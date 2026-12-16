export default {
  extends: ["@commitlint/config-conventional"],
  parserPreset: {
    parserOpts: {
      headerPattern:
        /^(?:[\p{Extended_Pictographic}\u200D\uFE0F]+\s+)?(\w+)(?:\((.+)\))?(!)?: (.+)$/u,
      headerCorrespondence: ["type", "scope", "flag", "subject"],
    },
  },
};
