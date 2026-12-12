const legacyPosts = new Map([
  ["contact", "the-space-between"],
  ["galaxy", "how-a-spiral-holds"],
  ["tide", "drawing-a-tide"],
]);
function migrateBlogPath(path) {
  if (typeof path !== "string") return "";
  const [root, slug] = path.split("/");
  if (root !== "#notes") return path;
  return "#blogs/" + (legacyPosts.get(slug) || slug || "");
}
const posts = [
  {
    id: "the-space-between",
    illustration: 0,
    excerpt: "How a sliver of empty space holds two hands in tension.",
    title: "The space between",
    topic: "Composition",
    paragraphs: [
      "The smallest part of this picture does the most work. Two fingertips stop just short of each other. Cover the gap with a thumb and the gesture loses its tension.",
      "An early version drew a horizontal flare straight across the hands. It caught the knuckles and joined fingers that needed to stay separate. Turning the light through the gap gave each fingertip its outline back.",
      "The dust moves at two speeds around that fixed point. Follow a bright grain for a moment, then look back at the hands. The stillness becomes easier to see.",
    ],
  },
  {
    id: "how-a-spiral-holds",
    illustration: 1,
    excerpt:
      "A little rotation turns four straight lines of dots into a galaxy.",
    title: "How a spiral holds",
    topic: "Particle systems",
    paragraphs: [
      "Start with four straight lines of dots radiating from one point. Give each dot a little more rotation than its neighbor closer to the center. By the time you reach the edge, the lines have become arms.",
      "Perfect spacing makes the result look like a pinwheel. A small random angle breaks the edges. Placing more dots near the center builds a bright nucleus without drawing a separate circle.",
      "Now tilt the disk by compressing its vertical axis. A point moving at a steady pace seems to slow at the ends of its orbit. That change in apparent speed gives the flat drawing depth.",
    ],
  },
  {
    id: "drawing-a-tide",
    illustration: 2,
    excerpt: "A small delay between rows of dots makes a wave travel.",
    title: "Drawing a tide",
    topic: "Motion studies",
    paragraphs: [
      "Draw a wave. Copy it one row down and let the copy start a fraction of a second later. Repeat until the page fills. A tiny delay between neighbors becomes a long diagonal ridge.",
      "A single rhythm produces a surface that feels mechanical. Add a shorter wave traveling the other way and a crest can build up, flatten and split into two.",
      "Watch one narrow slice of the field. The dots mostly rise and fall in place while the shape travels across the screen. The eye follows the crest instead of the individual points.",
    ],
  },
  {
    id: "light-in-transit",
    title: "Light in transit",
    topic: "Night sky",
    illustration: 3,
    excerpt: "The light in a single patch of sky can span centuries.",
    paragraphs: [
      "The sky has no single present. Moonlight reaches us in a little over a second. Sunlight takes about eight minutes. Light from the nearest star beyond the Sun has been on the road for more than four years.",
      "Hold two fingers up to frame a patch of sky. Inside that small rectangle, a satellite can cross a constellation in seconds. One point of light is almost live. Its neighbors are messages from different centuries.",
      "That is the strange pleasure of looking up. The eye makes one picture out of arrivals that left home at wildly different times.",
    ],
  },
];
