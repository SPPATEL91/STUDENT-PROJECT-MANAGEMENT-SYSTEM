module.exports = {
  testEnvironment: "jsdom",
  testRegex: "/src/.*\\.(test|spec)\\.(js|jsx|ts|tsx)$",
  setupFilesAfterEnv: ["<rootDir>/src/setupTests.js"],
  transform: {
    "^.+\\.(js|jsx|mjs|cjs|ts|tsx)$": "<rootDir>/node_modules/react-scripts/config/jest/babelTransform.js",
  },
  moduleNameMapper: {
    "^react-router/dom$": "<rootDir>/node_modules/react-router/dist/development/dom-export.js",
    "^.+\\.(css|less|scss|sass)$": "identity-obj-proxy",
    "^.+\\.(png|jpg|jpeg|gif|webp|svg)$": "<rootDir>/node_modules/react-scripts/config/jest/fileTransform.js",
  },
};
