---
title: 第 10 周：这回，题目没告诉我该改哪儿
date: 2026-12-06
updated: 2026-12-07
categories:
  - 周报
tags:
  - Web
  - 四级
---

“我是完成了但是我并没有理解这代码的意思，以后还是写不出来。”周二我说这话的时候，屏幕上 3 行都是“通过”。前几天我还在想，怎么学了快半年，还在学 SQL？一翻日期，我是 10 月 11 日才转的 Web，10 月 23 日才开始学 SQL。到这周也就一个半月，算完我才反应过来，原来是我太着急了。

<!-- more -->

## 小猫贴纸的 3 元是怎么取出来的

12 月 2 日，我给[上周那个商品搜索](/posts/2026/11/week9-cpp-search/)加了价格排序。还是搜「猫」、选「文具」。便宜的在前，价格是 3、9、18；贵的在前，就变成 18、9、3。第三次我传了个 `other`，又按从低到高排。这几个选项该怎么处理，注释里已经写了。

```python
def search(keyword, category, sort):
    # TODO：low 选低价在前，high 选高价在前，其余默认低价在前。
    # order 只能取程序写好的 "price ASC" 或 "price DESC"。
    if sort == "low":
        order = "price ASC"
    elif sort == "high":
        order = "price DESC"
    else:
        order = "price ASC"
    sql = ("SELECT name, price FROM products WHERE name LIKE ? AND category = ? "
           f"ORDER BY {order}")
    return db.execute(sql, ("%" + keyword + "%", category)).fetchall()
```

我卡的是核对结果的这几行：

```python
for sort, expected in [("low", [3, 9, 18]), ("high", [18, 9, 3]),("other", [3, 9, 18])]:
    prices = [price for _, price in search("猫", "文具", sort)]
    print(f"{sort:5} 实际 {prices}；预期 {expected}；"
          f"{'通过' if prices == expected else '未通过'}")
```

第一行的 `for` 换的是排序选项。我没看懂的是第二行，`for _, price` 每次拿到什么？选 `low` 时，第一件查回来的是 `("小猫贴纸", 3)`。名字给了 `_`，后面没用它；`price` 接到 3。方括号开头写的是 `price`，所以最后拿去跟 `expected` 比的是 `[3, 9, 18]`，里面一个商品名都没有。

## 服务器说「头像已接受」

换头像那题里有张图就叫「新头像」，没带后缀。明明是张能打开的 PNG，程序却嫌它的名字不对。我把看文件名结尾的判断去掉，函数改完是这样：

```python
def avatar_suffix(original_name, data):
    image_format = decoded_format(data)
    if image_format == 'PNG':
        return '.png'
    if image_format == 'JPEG':
        return '.jpg'
    return None
```

`original_name` 还在第一行，可下面已经不用它了。「新头像」读出来是 PNG，函数照样返回 `.png`。5 个样例都过了。

周六我在浏览器里传了两张图。传那张 PNG，服务器回了 200，里面写着「头像已接受」。换成树叶那张 GIF，回的是 415。我拿着回复里的那句话去找，后台正好有这两行：

```python
if pic.format not in {"JPEG", "PNG"}:
    return self.message(415, "这种图片格式不能作为头像，请选 PNG 或 JPEG")
```

树叶那张读出来是 GIF，刚好走到这个 `return`。浏览器里看到的 415 和那句话，原来都是这一行回给我的。

第一道头像题开头就说「只需修改 `avatar_suffix`」。周日的「活动周刊」只说了一件怪事：题里的同学在「本周报名」搜「松林」，搜到一场早就结束的「迎新桌游夜」。她退回去清空搜索框，桌游夜又没了。题目给了一份页面摘录和一份程序，先翻哪个都行。那天我去参加学生代表大会，从早上 9 点到下午 4 点，实在太累了，这道题就没做。

## 其他：这周的四级

这周改了篇作文，问大学的体育场地要不要对外开放。我赞成，原先能想到的理由就一句「这样生活会更好」。改的时候我想，附近居民想锻炼，缺块场地，要是能进学校就有地方去了。可要是赶上学生上体育课呢？两拨人都得用这块场地，这回作文里总算有个具体的例子了。

周五做了一篇仔细阅读，5 道对了 2 道。周六没看英语，周日那份阅读也没做完。下周六就考四级了。

## 12 月 7 日，周一补记

今天又做了一篇仔细阅读，5 道对了 3 道。一道是找错了原文位置。另一道我找到那句话了，却把 `come as no surprise` 看成了「让人惊讶」。原文说的是电影还用古典音乐配乐，谁都不会觉得奇怪。

桌游夜那题，我先猜该改 `menu` 函数。点进详情明明写着「已结束」，奇怪的是它怎么混进了报名名单。我就先看是谁把这张名单列出来的。

我把「或者」换成了「并且」，再搜「松林」。桌游夜倒是没了，可读诗会和音乐会也没了，一个都搜不出来。代码里那句查询分两段写，各有一对引号，我还以为查了两次。问过才知道，Python 先把这两段接成一句，数据库只查一次。按我刚改的写法，活动名和地点得同时带「松林」，难怪名单是空的。

后来我把名字和地点这两个条件括在一起。`menu` 里有搜索词时，走的是这几行：

```python
if words:
    sql = ("SELECT id, title FROM events WHERE state = ? AND (title LIKE ? OR venue LIKE ?) ORDER BY id")
    term = "%" + words + "%"
    return list(db.execute(sql, (state, term, term)))
```

第一个问号是活动状态，得是「报名中」。后面两个传的都是 `%松林%`，名字或地点有一处对得上就行。再跑一次，02 冬日读诗会留下了，它在松林书屋办。04 松林音乐会也在，地点是大礼堂，这回对上的是名字。

结果我往下一看，怎么还有「迎新桌游夜」？我还说了句：“哎呀还是不对啊。”回去看程序，这两行是挨着的：

```python
show_menu(db, "本周报名", "松林")
print("活动详情：" + " / ".join(detail(db, 3)) + "\n")
```

第一行列的报名名单到 04 就结束了。下一行开头明明写着「活动详情」，它单独查的是 03 号。我多看了一行。
