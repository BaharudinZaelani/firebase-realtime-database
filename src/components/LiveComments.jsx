/* eslint-disable no-unused-vars */
import { useEffect, useState } from "react";
import {
  ref,
  query,
  orderByChild,
  limitToLast,
  onChildAdded,
  onChildChanged,
  onChildRemoved,
} from "firebase/database";
import { rtdb } from "../utils/firebase";
import { MessageSquare } from "lucide-react";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import "../assets/css/Comments.css";

export default function LiveComments() {
  const [comments, setComments] = useState([]);

  useEffect(() => {
    const commentsRef = ref(rtdb, "comments");
    const commentsQuery = query(
      commentsRef,
      orderByChild("createdAt"),
      limitToLast(50),
    );

    const unsubscribeAdd = onChildAdded(commentsQuery, (snapshot) => {
      const newComment = { id: snapshot.key, ...snapshot.val() };
      setComments((prev) => {
        if (prev.find((c) => c.id === newComment.id)) return prev;
        const updated = [...prev, newComment];
        return updated.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
      });
    });

    const unsubscribeChanged = onChildChanged(commentsQuery, (snapshot) => {
      setComments((prev) =>
        prev.map((c) =>
          c.id === snapshot.key ? { id: snapshot.key, ...snapshot.val() } : c,
        ),
      );
    });

    const unsubscribeRemoved = onChildRemoved(commentsQuery, (snapshot) => {
      setComments((prev) => prev.filter((c) => c.id !== snapshot.key));
    });

    return () => {
      unsubscribeAdd();
      unsubscribeChanged();
      unsubscribeRemoved();
    };
  }, []);

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return "Baru saja";

    try {
      // Validasi timestamp
      const date = new Date(timestamp);

      // Cek apakah date valid
      if (isNaN(date.getTime())) {
        return "Baru saja";
      }

      const now = new Date();
      const diffInMinutes = Math.floor((now - date) / (1000 * 60));

      if (diffInMinutes < 1) return "Baru saja";
      if (diffInMinutes < 60) return `${diffInMinutes} menit yang lalu`;
      if (diffInMinutes < 1440) {
        const hours = Math.floor(diffInMinutes / 60);
        return `${hours} jam yang lalu`;
      }

      // Format untuk lebih dari 1 hari
      return format(date, "dd MMM yyyy, HH:mm", { locale: id });
    } catch (e) {
      console.error("Error formatting timestamp:", e);
      return "Baru saja";
    }
  };

  const handleDelete = (commentId) => {
    // Implement delete functionality
    console.log("Delete comment:", commentId);
  };

  const handleReport = (commentId) => {
    // Implement report functionality
    console.log("Report comment:", commentId);
  };

  return (
    <div className="w-full">
      {/* Comments List */}
      <div className="flex flex-col w-full gap-2">
        {comments.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 md:py-12">
            <MessageSquare className="w-16 h-16 mb-4 opacity-30" />
            <p className="text-lg font-medium text-gray-500">
              Belum ada komentar
            </p>
            <p className="text-sm text-gray-400 mt-1">
              Jadilah yang pertama berkomentar!
            </p>
          </div>
        ) : (
          comments.map((comment) => (
            <div
              key={comment.id}
              className="group bg-gray-50 hover:bg-white rounded px-3 py-1 transition-all duration-300 border border-transparent hover:border-blue-100 hover:shadow-sm"
            >
              {/* Comment Header */}
              <div className="w-full">
                <div className="flex gap-2 justify-between w-full items-center">
                  <h4 className="font-semibold text-gray-800">
                    {comment.name || "Anonim"}
                  </h4>
                  <div className="text-xs text-gray-500">
                    <span>{formatTimestamp(comment.createdAt)}</span>
                  </div>
                </div>
              </div>

              {/* Comment Body */}
              <div className="mb-4">
                <p className="text-gray-700 text-xs leading-relaxed whitespace-pre-wrap">
                  {comment.message}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
