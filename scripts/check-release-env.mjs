// Release build gate for nutrilint-website (P1-08).
// Invoked only by `npm run build:release` / CI; never blocks local `dev` or plain `build`.
const requiredVars = [
  "VITE_DOWNLOAD_BASE_URL",
  "VITE_BUYOUT_URL",
  "VITE_ICP_RECORD",
];

const missing = requiredVars.filter((name) => {
  const val = process.env[name];
  return !val || val.trim() === "";
});

if (missing.length > 0) {
  console.error(
    `[release-env-gate] 拒绝构建正式官网：缺少以下必填发布环境变量：${missing.join(", ")}`
  );
  console.error(
    "请先注入真实签名安装包下载基址、买断码购买地址及 ICP 备案号后再运行 build:release。"
  );
  process.exit(1);
}

console.log("[release-env-gate] 全部发布环境变量校验通过。");
