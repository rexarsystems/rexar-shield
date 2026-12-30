// The one part a browser accepts only in JavaScript. PARTS and BOXES come from youtube.sadu, through rules.js.
{
  // Only the answer that plays a video is touched, and only its ads are taken out of it.
  const clean = (answer) => {
    for (const video of [answer, answer?.playerResponse]) {
      if (video?.videoDetails) for (const part of PARTS) delete video[part];
    }
    return answer;
  };

  // The first video comes inside the page.
  let first;
  Object.defineProperty(window, "ytInitialPlayerResponse", {
    configurable: true,
    get: () => first,
    set: (answer) => { first = clean(answer); },
  });

  // Moving on to another video: its answer comes in pieces, and the one that names its type and has a player is the video.
  const parse = JSON.parse;
  JSON.parse = function (...given) {
    const piece = parse.apply(this, given);
    return piece?.responseType && piece.playerResponse ? clean(piece) : piece;
  };

  // A video asked for on its own, such as a short one.
  const json = Response.prototype.json;
  Response.prototype.json = async function () {
    const answer = await json.call(this);
    return this.url.includes("/youtubei/v1/player") ? clean(answer) : answer;
  };

  const style = document.createElement("style");
  style.textContent = `${BOXES.join(",")}{display:none!important}`;
  document.documentElement.append(style);
}
