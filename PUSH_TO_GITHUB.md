# 推送到 GitHub

本地已经完成：`git init`、首次提交（55 个文件）。

## 你只需要 3 步

### 1. 在 GitHub 上新建仓库

1. 打开 https://github.com/new
2. **Repository name** 填：`nianjingdaka`（或你喜欢的名字）
3. 选 **Private** 或 **Public**
4. **不要**勾选 “Add a README file”
5. 点 **Create repository**

### 2. 添加远程并推送（在项目目录执行）

把下面命令里的 `你的用户名` 换成你的 GitHub 用户名，`nianjingdaka` 如果你在上一步用了别的仓库名就一起改掉。

```bash
cd c:\Users\lindi\nianjingdaka

git remote add origin https://github.com/你的用户名/nianjingdaka.git

git push -u origin master
```

如果 GitHub 提示你登录，按提示用浏览器或 Personal Access Token 完成认证即可。

### 3. （可选）改成本地 Git 显示名

当前提交用的是本地配置的 `lindi`。若要改成你的 GitHub 昵称和邮箱，可在同一目录执行：

```bash
git config user.name "你的昵称"
git config user.email "你的GitHub邮箱或 noreply 邮箱"
```

之后的新提交就会用这个身份。

---

推送完成后，在 Vercel 里 **Import** 这个 GitHub 仓库即可部署前端。
