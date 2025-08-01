module.exports = {
  // 根据你的项目文件类型配置, 可删除fix调整
  "*.{js,jsx,ts,tsx}": ["eslint --fix", "prettier --write"],
  "*.{json,md,yml}": ["prettier --write"]
};
