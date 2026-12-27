# Youiz3D 1.1

20、29、30、31、32、35、36 共用精细机械总成；若 clip.cameraSpec 非空，使用其 fov 和 distance，从 (0,0,distance) 看原点，近裁剪面 0.5。第 31 号在 500 ms 对应参考构图。第 32 号可通过 image 传入自有视频纹理。其余 51 项仍为 1.0 级别。 · Three.js r160
01–58 号为实时程序化模型，不依赖网站控件，不含参考视频。加载 three.min.js 再加载 youiz3d.js，使用浏览器 CanvasTexture 字体。每项编号与动效菜单一一对应。打开 example.html 可独立切换。

```js
const clip=Youiz3D.create(29,{text:'样带', color:'#d4fe44',seed:18});
scene.add(clip.root); // THREE.Group，可平移、旋转、缩放
clip.update(1200); // 毫秒，0–2400，可倒拖；在你的渲染循环里传入时间
// 用完调用 clip.dispose()，会移出父对象并释放自建资源
```
Youiz3D.list() 返回 {id,name} 列表。默认正面朝 +Z，相机从 (2,2,11) 看原点，建议半球光和方向光。传入 image: THREE.Texture 可替换相框类的示例图片（所有相框共用），纹理由调用者管理。text 和 color 只作用于包含对应元素的预设；要换参数请释放后重新创建。浏览器版本需要 DOM 和 WebGL。无需加载 studies.js。root 为动画节点，若需对实例额外变换建议套父组。不是 Blender 工程或 GLB 静态文件。抽绳、玻璃、纸张等是近似形变与关键帧，54 为固定示例配色，不自动采样外部图。
