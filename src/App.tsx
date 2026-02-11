import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";
import "./App.css";

function App() {
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSelectImage() {
    try {
      setLoading(true);
      setResult("");

      // 调用原生文件选择器，限定图片格式
      const selected = await open({
        multiple: false,
        filters: [
          {
            name: "图片文件",
            extensions: ["png", "jpg", "jpeg", "webp", "bmp", "tiff", "gif"],
          },
        ],
      });

      if (!selected) {
        setResult("未选择任何文件");
        setLoading(false);
        return;
      }

      // 将路径传给 Rust 后端处理
      const response = await invoke<string>("process_image", {
        path: selected,
      });
      setResult(response);
    } catch (error) {
      setResult(`❌ 错误: ${error}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container">
      <h1>🧑 SuperFace</h1>
      <p>选择一张人脸图片，Rust 后端将在沙盒环境下读取文件信息</p>

      <div className="row">
        <button onClick={handleSelectImage} disabled={loading}>
          {loading ? "处理中..." : "选择并处理人脸图片"}
        </button>
      </div>

      {result && (
        <pre
          style={{
            marginTop: "1.5rem",
            padding: "1rem",
            backgroundColor: "rgba(255, 255, 255, 0.08)",
            borderRadius: "8px",
            textAlign: "left",
            whiteSpace: "pre-wrap",
            wordBreak: "break-all",
            fontSize: "0.95rem",
            lineHeight: "1.6",
          }}
        >
          {result}
        </pre>
      )}
    </main>
  );
}

export default App;
