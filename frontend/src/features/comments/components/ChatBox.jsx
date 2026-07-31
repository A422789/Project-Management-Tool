import { useEffect, useState, useTransition, useRef } from 'react';
import { useComments } from '../hooks/useComments';
import { useAuth } from '../../auth/useAuth';

function ChatBox({ projectId, taskId, onClose }) {
  const { user } = useAuth();
  const { comments, loading, error, addComment, editComment, removeComment, loadComments } = useComments(projectId, taskId);
  const [commentText, setCommentText] = useState('');
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState('');
  const [isPending, startTransition] = useTransition();
  const commentsEndRef = useRef(null);

  useEffect(() => {
    loadComments();
  }, [projectId, taskId]);

  useEffect(() => {
    commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [comments]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    startTransition(async () => {
      await addComment(commentText.trim());
      setCommentText('');
    });
  };

  const handleEditSubmit = (commentId) => {
    if (!editText.trim()) return;
    startTransition(async () => {
      await editComment(commentId, editText.trim());
      setEditId(null);
      setEditText('');
    });
  };

  const startEdit = (comment) => {
    setEditId(comment._id);
    setEditText(comment.text);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200/80 shadow-md flex flex-col h-[400px] overflow-hidden">
      {/* Header */}
      <div className="bg-gray-50 border-b border-gray-150 px-4 py-3 flex justify-between items-center">
        <div>
          <h3 className="text-xs font-bold text-gray-800">Task Discussion</h3>
          <p className="text-[10px] text-gray-400">Discuss progress, clarify constraints</p>
        </div>
        {onClose && (
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 cursor-pointer">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </div>

      {/* Message List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-gray-50/30">
        {loading ? (
          <p className="text-center text-[11px] text-gray-400 py-4">Loading comments...</p>
        ) : error ? (
          <p className="text-center text-[11px] text-red-500 py-4">{error}</p>
        ) : comments.length === 0 ? (
          <div className="text-center py-10">
            <span className="text-xl">💬</span>
            <p className="text-[10px] text-gray-400 mt-1">No comments yet. Start the conversation!</p>
          </div>
        ) : (
          comments.map((comment) => {
            const isMe = comment.author?._id === user?._id;
            const initials = comment.author?.username
              ?.split('_')
              .map((n) => n[0])
              .slice(0, 2)
              .join('')
              .toUpperCase() || '?';

            return (
              <div key={comment._id} className={`flex items-start gap-2.5 ${isMe ? 'flex-row-reverse' : ''}`}>
                {/* Avatar */}
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-white text-[10px] font-bold shadow-xs flex-shrink-0 ${
                  isMe ? 'bg-gradient-to-br from-purple-brand to-blue-brand' : 'bg-gray-300'
                }`}>
                  {initials}
                </div>

                <div className="flex flex-col max-w-[70%]">
                  {/* Author Name */}
                  <span className={`text-[9px] font-bold text-gray-400 mb-0.5 ${isMe ? 'text-right' : ''}`}>
                    {comment.author?.username}
                  </span>

                  {/* Text Container */}
                  <div className={`p-2.5 rounded-xl shadow-xs border relative group ${
                    isMe
                      ? 'bg-purple-brand/10 text-purple-dark border-purple-brand/10 rounded-tr-none'
                      : 'bg-white text-gray-700 border-gray-150 rounded-tl-none'
                  }`}>
                    {editId === comment._id ? (
                      <div className="flex flex-col gap-1.5 min-w-[150px]">
                        <input
                          type="text"
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          className="w-full border border-gray-200 rounded-lg p-1 text-xs text-gray-800 focus:outline-none"
                        />
                        <div className="flex justify-end gap-1.5">
                          <button onClick={() => setEditId(null)} className="text-[9px] font-semibold text-gray-500 hover:text-gray-700 cursor-pointer">Cancel</button>
                          <button onClick={() => handleEditSubmit(comment._id)} className="text-[9px] font-bold text-purple-brand cursor-pointer">Save</button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="text-xs leading-relaxed break-words">{comment.text}</p>
                        
                        {/* Hover Actions */}
                        {isMe && (
                          <div className={`absolute top-1 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-transparent px-1 rounded ${
                            isMe ? '-left-12' : '-right-12'
                          }`}>
                            <button onClick={() => startEdit(comment)} className="p-0.5 text-gray-400 hover:text-blue-600 cursor-pointer" title="Edit">
                              <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                              </svg>
                            </button>
                            <button onClick={() => removeComment(comment._id)} className="p-0.5 text-gray-400 hover:text-red-500 cursor-pointer" title="Delete">
                              <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                              </svg>
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={commentsEndRef} />
      </div>

      {/* Input box form */}
      <form onSubmit={handleSubmit} className="p-3 border-t border-gray-150 bg-white flex gap-2">
        <input
          type="text"
          placeholder="Write a comment..."
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-700 placeholder-gray-400 outline-none focus:bg-white focus:border-purple-brand/60"
        />
        <button
          type="submit"
          disabled={isPending || !commentText.trim()}
          className="px-3.5 py-2 rounded-xl bg-purple-brand text-white font-bold text-xs hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex-shrink-0"
        >
          Send
        </button>
      </form>
    </div>
  );
}

export default ChatBox;
