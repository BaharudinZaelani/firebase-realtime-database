import { useState } from "react";
import { ref, push, set, serverTimestamp } from "firebase/database";
import { rtdb } from "./utils/firebase";
import LiveComments from "./components/LiveComments";
import { Send, Loader2 } from "lucide-react"; // Tambahkan package lucide-react untuk ikon
import "./assets/css/App.css";
function App() {
  const [message, setMessage] = useState("");
  const [name, setName] = useState("Anonim");
  const [loading, setLoading] = useState(false);

  const sendComment = async () => {
    if (!message.trim() || loading) return;

    setLoading(true);
    try {
      const commentsRef = ref(rtdb, "comments");
      const newCommentRef = push(commentsRef);

      await set(newCommentRef, {
        name: name,
        message: message,
        createdAt: serverTimestamp(),
      });

      setMessage("");
    } catch (e) {
      alert("Gagal mengirim: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Live Comments Section - Takes 2/3 on large screens */}
          <div className="lg:col-span-2">
            <div className="md:bg-white md:rounded-2xl p-4 md:p-6 overflow-auto flex flex-col">
              <div className="flex-1 flex h-full overflow-auto w-full">
                <LiveComments />
              </div>
            </div>
          </div>

          {/* Input Section - Takes 1/3 on large screens */}
          <div className="lg:col-span-1 absolute md:static bottom-0 right-0 left-0">
            <div className="bg-white rounded-2xl shadow-xl p-6 flex flex-col">
              <div className="flex-1 flex flex-col">
                <div>
                  <div>
                    <textarea
                      disabled={loading}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tulis sesuatu ..."
                      className="w-full p-2 h-15 md:h-auto bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                      onKeyDown={(e) =>
                        e.key === "Enter" && !e.shiftKey && sendComment()
                      }
                      rows={4}
                    />
                  </div>

                  <div className="flex gap-2 items-center">
                    <div className="flex-2">
                      <input
                        type="text"
                        placeholder="Anonim"
                        className="w-full p-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </div>
                    <div className="flex-1">
                      <button
                        disabled={loading || !message.trim()}
                        onClick={sendComment}
                        className="w-full py-3 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
                      >
                        {loading ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                          </>
                        ) : (
                          <>
                            <Send className="w-5 h-5" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
