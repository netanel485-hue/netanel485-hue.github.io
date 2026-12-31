# ההקלטות בעברית

הקול הוא קול ממוחשב (לא אדם שהוקלט באולפן), בשם "maya", שנוצר מראש ונשמר כקבצים. האתר לא פונה לשום שירות בזמן שהילד לומד.

- המנוע: [BlueV3](https://huggingface.co/notmax123/BlueV3-onnx), קוד ברישיון MIT, חלק מהמודל ברישיון OpenRAIL-M.
- הקול מבוסס על מאגר [LibriTTS-R](https://www.openslr.org/141/), ברישיון [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). הקול עובד ליצירת דיבור בעברית.
- הבדיקה: כל קובץ הושמע ל-[whisper-heb-ipa](https://huggingface.co/notmax123/whisper-heb-ipa) (Apache 2.0) והושווה להגייה שתוכננה. הכלים ב-`tools/voice/`.
