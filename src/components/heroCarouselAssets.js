import imageSizes from './heroImageSizes.json';

const assets = require.context('../assets/heroImages', false, /\.(png|jpe?g|svg)$/i);
const mobileImages = new Set([
  '13 Pro - 1.png', '8.jpg', '8.png', 'Banking.png', 'Dribbble Shot HD - 1.png', 'Dribbble Shot HD.png',
  'For website.png', 'Home-2.png', 'Home-5.png', 'Home.png', 'Intro-6.png', 'Intro.png', 'Now Playing.png',
  'Queue.png', 'Splash Screen - 2 – 29.png', 'userlmn_01960bae78e582eeaf22f7060c0e4720.png',
  'userlmn_13e0253c1f8a128df3caf36630cedb5e.png', 'userlmn_5441a1feb5e3c786a328dcca4432b721.png',
  'userlmn_5cde6b1beb27a8f6028ff09bff638ea4.png', 'userlmn_82db11ae0c8bf308036ac9edb85b0d1d.png',
  'userlmn_af49a4d1c01c296a1c7938e976652938.png', 'userlmn_efc0721fc01dcc8da54af3e1f8f937aa.png',
]);
const originalTitles = [
  'Mobile dashboard', 'Project workspace', 'Payment confirmation', 'Subscription form', 'Mobile wireframes',
  'Finance app screens', 'Analytics dashboard', 'Media browsing', 'Music player', 'Mobile learning',
  'Loan application', 'Project tracking', 'Shopping feed', 'Mobile form', 'Shopping collection',
  'Onboarding confirmation', 'Editorial onboarding', 'Music player screen', 'Playlist screen', 'Storyboard',
  'Map exploration', 'User persona', 'Model builder', 'Workflow canvas', 'Prediction tool', 'Learning app mockup',
  'FitBites', 'Workflow builder', 'Project workspace', 'User persona', 'Media app mockup', 'Finance app mockup',
  'Music app mockup', 'Storyboard', 'Analytics dashboard', 'Mobile wireframes', 'Project tracking',
  'Payment confirmation', 'Loan application', 'Shopping app',
];
const allImageKeys = assets.keys().sort();
const imageKeys = allImageKeys.filter(key => {
  const name = key.replace(/^\.\//, '');
  const size = imageSizes[name];
  return !mobileImages.has(name) && (!size || size[0] >= size[1]);
});
const titledKeys = allImageKeys.filter(key => !/\.jpe?g$/i.test(key));

export const defaultHeroCarouselImages = imageKeys.map(key => {
  const filename = key.replace(/^\.\//, '');
  const size = imageSizes[filename];
  return {
    filename,
    title: originalTitles[titledKeys.indexOf(key)] || 'Design preview',
    url: assets(key),
    ratio: size ? size[0] / size[1] : 1.5,
  };
});
