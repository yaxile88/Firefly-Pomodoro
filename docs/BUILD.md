# 从源码构建

在解压后的仓库根目录使用 Node.js 22 或更高版本运行下面的命令。

```sh
node work/vision/portable.cjs
```

生成的单文件位于 outputs 目录。构建脚本把网页、字体、图像和本地模型打包，轻量版省略大型模型。已附带按图像内容匹配的 WebP 缓存，原样构建不需要联网或安装第三方依赖。若修改 PNG 或删除缓存，需要先安装 Chrome，并在仓库根目录运行 `npm install --no-save playwright`。

- [应用入口](../work/pomodoro/index.html) 与同目录下的 JS、CSS 是编辑源文件。
- [视觉组件](../work/pomodoro/vision/README.txt) 记录了上游和模型分段格式。
- 如需核对原始模型，运行 `node work/vision/unpack.cjs`。脚本验证分段、解压到 outputs/unpacked 并打印 SHA-256。
- [打包脚本](../work/vision/portable.cjs) 从本地文件读取资源。测试时用浏览器直接打开 outputs 里的 HTML。
- 仓库包含模型分段、字体及图像。保留二进制文件内容，避免对其做文本换行转换。
- 更改版本号时同步修改 index.html 中的 app-version 和更新记录。发布时提供对应源码及第三方许可。
