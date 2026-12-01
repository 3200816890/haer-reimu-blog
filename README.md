# haer Blog

个人学习博客，使用 Hexo 8.1.1 和 Reimu 1.12.3。首页、归档、关于、友链、文章目录、分类、标签和 Atom 订阅均由静态文件提供。

[访问博客](https://3200816890.github.io/haer-reimu-blog/) · [GitHub 仓库](https://github.com/3200816890/haer-reimu-blog) · [下载讲解 PPT](./presentation/haer-blog.pptx)

## 本地预览

安装 Node.js 20.19 或更高版本，在项目目录执行以下命令。预览地址为 <http://localhost:4000/haer-reimu-blog/>。

```shell
npm ci
npm start
```

只看生成好的网页时，可在本目录执行 `node preview.cjs`，然后打开终端打印的地址。这个命令只使用 Node.js 自带的模块。

## 修改资料和文章

| 内容 | 文件 |
| --- | --- |
| 站名、署名、简介、站点地址 | `_config.yml` |
| 导航、横幅、副标题、侧栏 | `_config.reimu.yml` |
| 头像链接 | `_config.yml` 中的 `author_avatar_url` |
| 关于、友链 | `source/about/index.md`、`source/friend/index.md` |
| 两篇文章及以后添加的原稿 | `source/_posts/` |
| 原站定制样式链接、导航转场 | `scripts/assets.js`、`source/js/navigation.js` |
| 样式脚本的引入、字体与主题依赖 | `scripts/assets.js` |
| 构建好的 HTML、CSS、JavaScript 和订阅文件 | `docs/` |

```shell
npm run new -- "一篇新的学习笔记"
npm run build
```

编辑新建 Markdown 顶部的标题、日期、分类和标签。在正文中插入 `<!-- more -->` 可指定首页显示的摘要。按日期自动生成归档，同一篇文章也可从多个标签页打开。

## 发布

本仓库的 GitHub Pages 发布源是 `main` 分支下的 `/docs`。更新内容后执行 `npm run build`，把原稿和构建好的 `docs/` 一起提交并推送到 `main`。当前的子路径为 `/haer-reimu-blog/`，更改仓库名时要同步修改 `_config.yml` 中的 `url` 和 `root`，再构建一次。

## 主题和图片出处

- 文章列表、归档、目录和移动端抽屉来自 [Reimu](https://github.com/D-Sketon/hexo-theme-reimu)，主题使用 MIT 许可，许可文本见 [licenses/Reimu-MIT.txt](licenses/Reimu-MIT.txt)。版式、配色及三层转场参考 [YH Blog](https://hhhuanyan.me/) 和[作者的实现说明](https://hhhuanyan.me/2026/06/14/blog-personality-page-reveal/)。
- 定制样式、头像、太阳波纹图标、横幅、文章封面和 16 张转场图均使用 [YH Blog](https://hhhuanyan.me/) 的原地址，打开网页时联网加载。横幅对应[《我推的孩子》动画官网的万圣节视觉](https://ichigoproduction.com/Season3/news/index00510000.html)。插画的权利属于各自权利人。
- Mulish 和 Noto Serif SC 随站点提供。字体及前端库的许可文件可在 `docs/vendor/licenses/` 查看。
