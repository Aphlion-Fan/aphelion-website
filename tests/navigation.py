"""Run against a local static server with Python Playwright and Chromium."""
import os
from shutil import which
from playwright.sync_api import sync_playwright, expect

URL = os.environ.get("SITE_URL", "http://localhost:3000/")
errors = []


def ready(page, path):
    page.wait_for_function("hash => location.hash === '#' + hash", arg=path)
    expect(page.locator("nav [aria-current]")).to_have_attribute("href", "#" + path.split("/")[0])
    expect(page.locator("main section:visible")).to_have_count(1)
    assert not errors, errors


def wheel(page, selector, dy, path):
    page.locator(selector).hover()
    page.mouse.wheel(0, dy)
    ready(page, path)


def collections(page):
    page.goto(URL + "#projects")
    ready(page, "projects/galaxy")
    wheel(page, "#works", 120, "projects/tide")
    wheel(page, "#works", -120, "projects/galaxy")
    page.click('nav a[href="#blogs"]')
    ready(page, "blogs/the-space-between")
    wheel(page, "#entries", 120, "blogs/how-a-spiral-holds")
    wheel(page, "#entries", -120, "blogs/the-space-between")
    page.keyboard.press("ArrowLeft")
    ready(page, "blogs/light-in-transit")
    page.keyboard.press("ArrowLeft")
    ready(page, "blogs/drawing-a-tide")
    page.click('nav a[href="#projects"]')
    ready(page, "projects/galaxy")
    page.go_back()
    ready(page, "blogs/drawing-a-tide")
    page.go_forward()
    ready(page, "projects/galaxy")
    page.click('nav a[href="#library"]')
    ready(page, "library/dune")
    wheel(page, "#cover", -120, "library/left-hand")
    page.click("#cover")
    ready(page, "library/left-hand/detail")
    page.keyboard.press("ArrowRight")
    ready(page, "library/dune/detail")
    page.reload()
    ready(page, "library/dune/detail")
    expect(page.locator("#reading")).to_be_visible()
    page.keyboard.press("Escape")
    ready(page, "library/dune")
    page.click('nav a[href="#about"]')
    ready(page, "about")
    page.click(".logo")
    ready(page, "home")
    page.click('aside a[href="#library"]')
    ready(page, "library/dune")


def search_and_save(page):
    page.keyboard.press("Control+k")
    page.fill("#query", "stanislaw")
    expect(page.locator("#matches a")).to_have_count(1)
    page.keyboard.press("ArrowDown")
    ready(page, "library/dune")
    page.keyboard.press("Enter")
    ready(page, "library/solaris/detail")
    page.keyboard.press("/")
    page.fill("#query", "water")
    page.keyboard.press("Escape")
    expect(page.locator("#finder")).not_to_be_visible()
    ready(page, "library/solaris/detail")
    page.click("#library .tools button:first-child")
    page.reload()
    page.click("#find")
    page.click('#filters button:text-is("Saved")')
    expect(page.locator("#matches a")).to_have_count(1)
    expect(page.locator("#matches a")).to_contain_text("Solaris")
    page.click("#matches button")
    expect(page.locator("#matches a")).to_have_count(0)
    page.keyboard.press("Escape")
    ready(page, "library/solaris/detail")
    page.keyboard.press("/")
    page.click('#filters button:text-is("Blogs")')
    page.fill("#query", "wave")
    page.keyboard.press("Enter")
    ready(page, "blogs/drawing-a-tide/detail")
    page.click('#blogs button[aria-label="Copy link"]')
    expect(page.locator("#notice")).to_have_text("Link copied")
    assert page.evaluate("navigator.clipboard.readText()") == page.url


def reading(page):
    page.set_viewport_size({"width": 390, "height": 710})
    page.goto(URL + "#notes/galaxy")
    ready(page, "blogs/how-a-spiral-holds")
    page.click("#openPost")
    ready(page, "blogs/how-a-spiral-holds/detail")
    page.mouse.move(205, 425)
    page.mouse.wheel(0, 1000)
    page.wait_for_function("document.querySelector('main').scrollTop>0")
    page.wait_for_timeout(220)
    page.mouse.wheel(0, 120)
    ready(page, "blogs/how-a-spiral-holds/detail")
    page.click("#nextPost")
    ready(page, "blogs/drawing-a-tide/detail")
    page.go_back()
    ready(page, "blogs/how-a-spiral-holds/detail")
    page.wait_for_function("document.querySelector('main').scrollTop>0")
    page.goto(URL + "#notes/bad-slug")
    ready(page, "blogs/the-space-between")
    page.goto(URL + "#library/bad-slug/detail")
    ready(page, "library/dune")
    page.goto(URL + "#bad-route")
    ready(page, "home")


def momentum(page):
    page.set_viewport_size({"width": 1366, "height": 768})
    page.goto(URL + "#projects/contact")
    ready(page,"projects/contact")
    page.evaluate("""() => {
      for (const dy of [7,11,17,22,44,36,22,12,7,4]) {
        document.querySelector('#dust').dispatchEvent(new WheelEvent('wheel', {
          bubbles:true, cancelable:true, deltaY:dy
        }))
      }
    }""")
    ready(page,"projects/galaxy")
    page.mouse.wheel(0,-120)
    ready(page,"projects/contact")
    page.keyboard.press("Control+k")
    page.locator("#matches").hover()
    page.mouse.wheel(0,420)
    page.wait_for_function("document.querySelector('#matches').scrollTop>0")
    ready(page,"projects/contact")
    page.keyboard.press("Escape")
    page.click("#projectPager a:last-child")
    ready(page,"projects/galaxy")
    page.click('nav a[href="#blogs"]')
    page.click("#openPost")
    page.click("#nextPost")
    ready(page,"blogs/how-a-spiral-holds/detail")
    page.click("#nextPost")
    ready(page,"blogs/drawing-a-tide/detail")
    page.keyboard.press("Escape")
    ready(page,"blogs/drawing-a-tide")
    page.click("#blogPager a:first-child")
    ready(page,"blogs/how-a-spiral-holds")


def touch(page):
    mobile=page.context.browser.new_page(
        viewport={"width":390,"height":844}, has_touch=True, is_mobile=True,
        reduced_motion="reduce"
    )
    mobile.on("pageerror",lambda e:errors.append(str(e)))
    c=mobile.context.new_cdp_session(mobile)
    def swipe(y):
        for i in range(10):
            c.send("Input.dispatchTouchEvent",{
                "type":"touchStart" if i==0 else "touchMove",
                "touchPoints":[{"x":242-i*12,"y":y}],
            })
        c.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]})
    mobile.goto(URL+"#home")
    ready(mobile,"home")
    assert mobile.evaluate("scrollY") == 0
    for i in range(15):
        c.send("Input.dispatchTouchEvent",{
            "type":"touchStart" if i==0 else "touchMove",
            "touchPoints":[{"x":170,"y":690-41*i}],
        })
    c.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]})
    ready(mobile,"about")
    mobile.goto(URL+"#projects/galaxy")
    swipe(288)
    ready(mobile,"projects/tide")
    mobile.tap('nav a[href="#blogs"]')
    swipe(410)
    ready(mobile,"blogs/how-a-spiral-holds")
    mobile.tap('nav a[href="#library"]')
    ready(mobile,"library/dune")
    cover=mobile.locator("#cover").bounding_box()
    swipe(cover["y"]+cover["height"]/2)
    ready(mobile,"library/solaris")
    mobile.tap("#cover")
    ready(mobile,"library/solaris/detail")
    mobile.tap("#backShelf")
    ready(mobile,"library/solaris")
    mobile.tap("#moviesLink")
    frame = mobile.locator("#filmFrame").bounding_box()
    swipe(frame["y"] + frame["height"]/2)
    ready(mobile, "library/movies/interstellar")
    mobile.tap("#filmFrame")
    ready(mobile, "library/movies/interstellar/detail")
    mobile.close()


def links(page):
    page.goto(URL+"#projects")
    for group,menu,slugs in [
        ("projects","works",["contact","galaxy","tide"]),
        ("blogs","entries",["the-space-between","how-a-spiral-holds","drawing-a-tide","light-in-transit"])
    ]:
        page.click(f'nav a[href="#{group}"]')
        for slug in slugs:
            path=group+"/"+slug
            page.click(f'#{menu} a[href="#{path}/detail"]')
            ready(page,path+"/detail")
            expect(page.locator("#"+menu)).to_be_hidden()
            page.click("#nextProject" if group=="projects" else "#nextPost")
            page.keyboard.press("ArrowLeft")
            ready(page,path+"/detail")
            page.click(f"#{group} .returnLink")
            ready(page,path)
            page.click(f"#{group} .openItem")
            page.reload()
            ready(page,path+"/detail")
            page.keyboard.press("Escape")
            ready(page,path)
    page.click('nav a[href="#library"]')
    for slug in ["dune","solaris","foundation","three-body","left-hand"]:
        page.click(f'#shelf a[href="#library/{slug}"]')
        page.click("#openBook")
        ready(page,"library/"+slug+"/detail")
        page.click("#backShelf")
        ready(page,"library/"+slug)


def landing(page):
    page.goto(URL)
    page.mouse.move(610,360)
    page.mouse.wheel(0,100)
    ready(page,"about")
    for target in ["projects/galaxy","blogs/the-space-between","library/dune"]:
        page.click('.destinations a[href="#'+target.split('/')[0]+'"]')
        ready(page,target)
        page.go_back()
        ready(page,"about")
        page.wait_for_function("scrollY >= innerHeight - 1")
    page.mouse.wheel(0,-100)
    ready(page,"home")
    page.click(".down")
    page.reload()
    ready(page,"about")
    page.click(".up")
    ready(page,"home")
    page.evaluate("""localStorage.setItem('aphelion-saved-v1',JSON.stringify(['#notes/tide']))""")
    page.reload()
    page.click("#find")
    page.click('#filters button:text-is("Saved")')
    page.click("#matches a")
    ready(page,"blogs/drawing-a-tide/detail")


def movies(page):
    overview = "library/movies/odyssey"
    detail = overview + "/detail"
    page.goto(URL + "#library/solaris")
    page.click("#moviesLink")
    ready(page, overview)
    expect(page.locator("#shelf")).to_be_hidden()
    expect(page.locator("#bookTitle")).to_have_text("The Odyssey")
    second = "library/movies/interstellar"
    page.keyboard.press("ArrowRight")
    ready(page, second)
    expect(page.locator("#bookTitle")).to_have_text("Interstellar")
    expect(page.locator("#filmFrame img")).to_have_attribute("src", "interstellar.webp")
    page.click("#filmFrame")
    ready(page, second + "/detail")
    expect(page.locator("#filmFrame img")).to_have_attribute("src", "interstellar-poster.webp")
    page.reload()
    ready(page, second + "/detail")
    third = "library/movies/oppenheimer"
    page.click("#next")
    ready(page, third + "/detail")
    expect(page.locator("#bookTitle")).to_have_text("Oppenheimer")
    expect(page.locator("#filmFrame img")).to_have_attribute("src", "oppenheimer-poster.webp")
    page.keyboard.press("Escape")
    ready(page, third)
    expect(page.locator("#filmFrame img")).to_have_attribute("src", "oppenheimer.webp")
    page.click("#filmFrame")
    ready(page, third + "/detail")
    fourth = "library/movies/constantine"
    page.click("#next")
    ready(page, fourth + "/detail")
    expect(page.locator("#bookTitle")).to_have_text("Constantine")
    art = page.locator("#filmFrame img")
    expect(art).to_have_attribute("src", "constantine-poster.webp")
    art.evaluate("img => img.decode()")
    page.keyboard.press("Escape")
    ready(page, fourth)
    expect(art).to_have_attribute("src", "constantine.webp")
    art.evaluate("img => img.decode()")
    page.click("#filmFrame")
    ready(page, fourth + "/detail")
    page.click("#next")
    ready(page, detail)
    page.keyboard.press("Escape")
    ready(page, overview)
    page.click("#filmFrame")
    ready(page, detail)
    expect(page.locator(".catalog")).to_be_hidden()
    page.click("#library .tools button:first-child")
    page.click("#library .tools button:last-child")
    assert page.evaluate("navigator.clipboard.readText()") == URL + "#" + detail
    page.reload()
    ready(page, detail)
    page.keyboard.press("Escape")
    ready(page, overview)
    page.click("#fictionLink")
    ready(page, "library/solaris")
    page.click("#find")
    page.click('#filters button:text-is("Saved")')
    page.click('#matches a:has-text("The Odyssey")')
    ready(page, detail)
    page.click("#backShelf")
    page.go_back()
    ready(page, detail)
    page.click("#find")
    page.fill("#query", "movies lawrence")
    expect(page.locator("#matches a")).to_contain_text("Constantine")
    page.fill("#query", "movies nolan")
    expect(page.locator("#matches a")).to_have_count(3)
    expect(page.locator("#matches a")).to_contain_text(["The Odyssey", "Interstellar", "Oppenheimer"])
    page.keyboard.press("Enter")
    ready(page, detail)

    mobile = page.context.browser.new_page(
        viewport={"width":390,"height":844}, has_touch=True, is_mobile=True,
        reduced_motion="reduce"
    )
    mobile.goto(URL + "#library")
    mobile.tap("#moviesLink")
    ready(mobile, overview)
    mobile.tap("#filmFrame")
    ready(mobile, detail)
    mobile.locator("#question").scroll_into_view_if_needed()
    expect(mobile.locator("#question")).to_be_in_viewport()
    mobile.tap("#backShelf")
    ready(mobile, overview)
    mobile.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"))
    context = browser.new_context(
        viewport={"width":1440,"height":810},
        permissions=["clipboard-read", "clipboard-write"],
        reduced_motion="reduce",
    )
    page = context.new_page()
    page.set_default_timeout(6000)
    page.on("pageerror", lambda error: errors.append(str(error)))
    for test in [collections, search_and_save, reading, momentum, touch, links, landing, movies]:
        test(page)
        print(test.__name__, "passed", flush=True)
    browser.close()
