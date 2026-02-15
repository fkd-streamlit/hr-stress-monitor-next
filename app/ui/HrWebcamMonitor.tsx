"use client";

import { useEffect, useRef, useState } from "react";

type HRState = {
  bpm: number | null;
  quality: "low" | "medium" | "good";
  note: string;
};

export default function HrWebcamMonitor() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [running, setRunning] = useState(false);
  const [hr, setHr] = useState<HRState>({
    bpm: null,
    quality: "low",
    note: "Start camera を押してください",
  });

  // ===============================
  // カメラ開始（安全版）
  // ===============================
  async function start() {
    try {
      // SSR防止
      if (typeof window === "undefined") {
        setHr({
          bpm: null,
          quality: "low",
          note: "ブラウザ環境ではありません（SSR）",
        });
        return;
      }

      // APIチェック
      const md = navigator?.mediaDevices;
      if (!md || typeof md.getUserMedia !== "function") {
        setHr({
          bpm: null,
          quality: "low",
          note:
            "getUserMediaが利用できません。HTTPS / localhost / 権限設定を確認してください。" +
            ` (secure=${String(window.isSecureContext)})`,
        });
        return;
      }

      // カメラ起動
      const stream = await md.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });

      streamRef.current = stream;

      if (!videoRef.current) return;

      videoRef.current.srcObject = stream;
      await videoRef.current.play();

      setRunning(true);

      setHr({
        bpm: null,
        quality: "medium",
        note: "カメラ起動成功。顔を中央に固定してください。",
      });

      // ---- ダミーHR表示（後でFFT置換）----
      fakeHRLoop();
    } catch (e: any) {
      setHr({
        bpm: null,
        quality: "low",
        note: `カメラ取得失敗: ${e?.name ?? ""} ${e?.message ?? e}`,
      });
    }
  }

  // ===============================
  // カメラ停止
  // ===============================
  function stop() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setRunning(false);

    setHr({
      bpm: null,
      quality: "low",
      note: "停止しました",
    });
  }

  // ===============================
  // ダミーHR（あとでFFT解析へ置換）
  // ===============================
  function fakeHRLoop() {
    let bpm = 72;

    const id = setInterval(() => {
      if (!running) {
        clearInterval(id);
        return;
      }

      bpm += (Math.random() - 0.5) * 2;

      setHr({
        bpm: Math.round(bpm),
        quality: "good",
        note: "計測中（ダミーHR）",
      });
    }, 1000);

    return () => clearInterval(id);
  }

  // unmount時停止
  useEffect(() => {
    return () => stop();
  }, []);

  // ===============================
  // UI
  // ===============================
  return (
    <div className="p-6 space-y-4">
      <h1 className="text-3xl font-bold">
        ❤️ HR Stress Monitor (Webcam)
      </h1>

      <p className="text-sm text-gray-500">
        ※ 医療用途ではありません（research prototype）
      </p>

      <div className="flex gap-3 items-center">
        {!running ? (
          <button
            onClick={start}
            className="px-4 py-2 bg-blue-600 text-white rounded-xl"
          >
            ▶ Start camera
          </button>
        ) : (
          <button
            onClick={stop}
            className="px-4 py-2 bg-red-500 text-white rounded-xl"
          >
            ■ Stop
          </button>
        )}

        <div className="border rounded-xl px-4 py-2">
          <div className="text-sm text-gray-500">Heart Rate (bpm)</div>
          <div className="text-2xl font-bold">
            {hr.bpm ?? "--"}
          </div>
        </div>
      </div>

      {/* 状態表示 */}
      <div className="text-sm text-gray-600">{hr.note}</div>

      {/* Debug Info */}
      <div className="text-xs text-gray-400">
        secureContext:{" "}
        {String(typeof window !== "undefined" && window.isSecureContext)} /
        mediaDevices:{" "}
        {String(
          typeof navigator !== "undefined" &&
            !!navigator.mediaDevices
        )} /
        getUserMedia:{" "}
        {String(
          typeof navigator !== "undefined" &&
            !!navigator.mediaDevices?.getUserMedia
        )}
      </div>

      {/* video */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="w-[720px] h-[400px] bg-black rounded-xl"
      />
    </div>
  );
}
