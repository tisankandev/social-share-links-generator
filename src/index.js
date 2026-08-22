// The published main entry. The previous version pointed at a file that did
// not exist, and the file it should have pointed at was a demo script that
// console.logged and exported nothing, so require() of this package failed.
const SocialShare = require('./social-share');

module.exports = SocialShare;
module.exports.SocialShare = SocialShare;
module.exports.default = SocialShare;
