// Sequential requests. One detector per video, never a copy of the video.
importScripts("aimodel.js", "aicoach.js");
let net = [];
self.onmessage = ({ data }) => {
  if (data.init) {
    net = data.init;
    return;
  }
  self.postMessage(AICoach.detect(data.gray, data.height, net, data.crowd));
};
