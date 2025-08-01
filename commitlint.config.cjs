module.exports = {
  rules: {
    // 确保提交信息符合 [TRY-xxxx] 描述格式
    'header-match-team-pattern': [2, 'always', /^\[TRY-\d+\]\s+.+/],
    // 限制标题最大长度
    'header-max-length': [2, 'always', 100],
    // 确保标题不为空
    'header-min-length': [2, 'always', 10]
  },
  plugins: [
    {
      rules: {
        'header-match-team-pattern': (parsed) => {
          const header = parsed.header || '';
          // 检查是否匹配 [TRY-xxxx] 格式
          const pattern = /^\[TRY-\w+\]\s+.+/;

          if (!pattern.test(header)) {
            return [
              false,
              '提交信息格式错误，请使用: [TRY-xxxx] 描述内容'
            ];
          }
          return [true];
        }
      }
    }
  ]
};
