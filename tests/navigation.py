"""Run against a local static server with Python Playwright and Chromium."""
import os
from shutil import which
from playwright.sync_api import sync_playwright, expect

URL = os.environ.get("SITE_URL", "http://localhost:3000/")
errors = []


def ready(page, path):
    page.wait_for_function("hash => location.hash === '#' + hash", arg=path)
    expect(page.locator("nav [aria-current]")).to_have_attribute("href", "#" + path.split("/")[0])
    expect(page.locator("section:visible")).to_have_count(1)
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
    page.click("#related")
    ready(page, "notes/galaxy")
    wheel(page, "#entries", 120, "notes/tide")
    wheel(page, "#entries", -120, "notes/galaxy")
    page.keyboard.press("ArrowLeft")
    ready(page, "notes/contact")
    page.keyboard.press("ArrowLeft")
    ready(page, "notes/tide")
    page.click("#study")
    ready(page, "projects/tide")
    page.go_back()
    ready(page, "notes/tide")
    page.go_forward()
    ready(page, "projects/tide")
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
    page.click('#filters button:text-is("Notes")')
    page.fill("#query", "wave")
    page.keyboard.press("Enter")
    ready(page, "notes/tide")
    page.click('#notes button[aria-label="Copy link"]')
    expect(page.locator("#notice")).to_have_text("Link copied")
    assert page.evaluate("navigator.clipboard.readText()") == page.url


def reading(page):
    page.set_viewport_size({"width": 390, "height": 710})
    page.goto(URL + "#notes/galaxy")
    ready(page, "notes/galaxy")
    page.mouse.move(205, 425)
    page.mouse.wheel(0, 1000)
    page.wait_for_function("document.querySelector('main').scrollTop>0")
    ready(page, "notes/galaxy")
    page.wait_for_timeout(220)  # New wheel gesture after reaching the bottom.
    page.mouse.wheel(0, 120)
    ready(page, "notes/tide")
    page.go_back()
    ready(page, "notes/galaxy")
    page.wait_for_function("document.querySelector('main').scrollTop>0")
    page.goto(URL + "#notes/bad-slug")
    ready(page, "notes/contact")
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
    page.click("#related")
    page.click("#nextNote")
    ready(page,"notes/tide")
    page.click("#notePager a:first-child")
    ready(page,"notes/galaxy")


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
    mobile.goto(URL+"#projects/galaxy")
    swipe(288)
    ready(mobile,"projects/tide")
    mobile.tap("#related")
    swipe(410)
    ready(mobile,"notes/contact")
    mobile.tap('nav a[href="#library"]')
    ready(mobile,"library/dune")
    cover=mobile.locator("#cover").bounding_box()
    swipe(cover["y"]+cover["height"]/2)
    ready(mobile,"library/solaris")
    mobile.tap("#cover")
    ready(mobile,"library/solaris/detail")
    mobile.tap("#backShelf")
    ready(mobile,"library/solaris")
    mobile.close()


def links(page):
    page.goto(URL+"#projects")
    for slug in ["contact","galaxy","tide"]:
        page.click(f'#works a[href="#projects/{slug}"]')
        ready(page,"projects/"+slug)
        page.click("#related")
        ready(page,"notes/"+slug)
        page.click("#study")
        ready(page,"projects/"+slug)
    page.click('nav a[href="#library"]')
    for slug in ["dune","solaris","foundation","three-body","left-hand"]:
        page.click(f'#shelf a[href="#library/{slug}"]')
        page.click("#openBook")
        ready(page,"library/"+slug+"/detail")
        page.click("#backShelf")
        ready(page,"library/"+slug)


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
    for test in [collections, search_and_save, reading, momentum, touch, links]:
        test(page)
        print(test.__name__, "passed", flush=True)
    browser.close()
