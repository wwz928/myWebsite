# 我的数字空间

一个原生 HTML、CSS、JavaScript 编写的响应式个人主页。

## 项目结构

```text
my-website/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── main.js
├── README.md
└── .gitignore
```

## 本地预览

直接用浏览器打开 `index.html` 即可。网站没有依赖安装步骤，也不需要构建工具。

## 部署到 Cloudflare Pages（GitHub 自动部署）

1. 将整个项目文件夹上传到 GitHub 仓库，确保 `index.html` 位于仓库根目录。
2. 在 Cloudflare 控制台打开 **Workers & Pages**，选择创建应用程序。
3. 选择继续使用 **Cloudflare Pages**，再选择 **Import an existing Git repository**。
4. 授权 GitHub 并选择本仓库。
5. 构建设置填写：
   - Framework preset：None
   - Production branch：`main`
   - Build command：留空
   - Build output directory：`/`（如果界面不接受 `/`，填写 `.`）
   - Root directory：留空（默认仓库根目录）
6. 点击 Save and Deploy。

部署完成后会获得 `https://项目名称.pages.dev` 地址。之后向 GitHub 的 `main` 分支提交更新，Cloudflare 会自动重新部署。

> 注意：选择 Git 集成部署后，不要再把同一个项目当作 Direct Upload 项目操作。Git 集成和直接上传是不同的部署方式。
