const CopyPlugin = require("copy-webpack-plugin");

module.exports = {
  mode: "production",
  entry: { "staffbase.group-switcher": "./src/index.tsx" },
  module: {
    rules: [{ test: /\.tsx?$/, use: "ts-loader", exclude: /node_modules/ }],
  },
  resolve: { extensions: [".tsx", ".ts", ".js"] },
  plugins: [new CopyPlugin({ patterns: ["manifest.json"] })],
};
