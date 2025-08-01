module.exports = {
  // 环境配置：指定代码运行的环境（浏览器 + Node.js）
  env: {
    browser: true,
    es2021: true,
    node: true,
    'vue/setup-compiler-macros': true // 关键配置：启用Vue宏支持
  },

  // 解析器：指定如何解析代码（TS 需用 @typescript-eslint/parser）
  parser: 'vue-eslint-parser', // Vue 单文件组件解析器
  parserOptions: {
    parser: '@typescript-eslint/parser', // TS 代码解析器
    ecmaVersion: 'latest', // 支持最新 ES 语法
    sourceType: 'module', // 支持 ES 模块（import/export）
    ecmaFeatures: {
      jsx: true // 支持 JSX（如需要）
    }
  },

  // 插件：注册需要使用的插件
  plugins: [
    'vue',
    '@typescript-eslint'
  ],

  // 继承规则集：复用已有的规则配置
  extends: [
    'eslint:recommended', // ESLint 官方推荐规则
    'plugin:vue/vue3-recommended', // Vue3 推荐规则
    'plugin:@typescript-eslint/recommended', // TS 推荐规则
    'plugin:prettier/recommended' // 整合 Prettier
  ],

  // 自定义规则：覆盖或新增规则（0=off, 1=warn, 2=error）
  rules: {
    // Vue 规则
    'vue/multi-word-component-names': 'off', // 关闭组件名多单词限制
    'vue/html-indent': ['error', 2], // 模板缩进 2 空格

    // TS/JS 规则
    'no-console': 'warn', // 警告使用 console
    'no-unused-vars': 'off', // 关闭原生未使用变量规则
    '@typescript-eslint/no-unused-vars': ['error', {
      argsIgnorePattern: '^_' // 忽略下划线开头的参数
    }],
    '@typescript-eslint/explicit-function-return-type': 'off', // 关闭函数返回值类型强制声明
    'quotes': ['error', 'single'], // 强制单引号
    'semi': ['error', 'always'] // 强制分号结尾
  }
};
