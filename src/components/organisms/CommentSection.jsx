import { useState, useEffect, useCallback } from "react";
import PropTypes from "prop-types";
import { Button, TextArea } from "../atoms";
import { UserInfo, ConfirmModal } from "../molecules";
import { commentStorage, subscribe } from "../../utils/storage";

export const CommentSection = ({ taskId, currentUser, className = "" }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [commentToDelete, setCommentToDelete] = useState(null);

  const loadComments = useCallback(async () => {
    try {
      const taskComments = await commentStorage.getByTask(taskId);
      setComments(
        (taskComments || []).sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
        ),
      );
    } catch (e) {
      console.error("Failed to load comments", e);
    }
  }, [taskId]);

  // Load comments with Real-time synchronization
  useEffect(() => {
    loadComments();

    // Subscribe to comments for this task
    const unsubscribe = subscribe("comments", () => {
      loadComments();
    });

    return () => unsubscribe();
  }, [taskId, loadComments]);

  const handleAddComment = async () => {
    if (!newComment.trim()) return;

    setIsSubmitting(true);

    try {
      await commentStorage.create({
        taskId,
        userId: currentUser.id,
        userName: currentUser.name,
        userAvatar: currentUser.avatar,
        content: newComment,
      });

      setNewComment("");
      await loadComments();
    } catch (e) {
      console.error("Failed to add comment", e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteComment = (commentId) => {
    setCommentToDelete(commentId);
  };

  const confirmDeleteComment = async () => {
    if (!commentToDelete) return;
    try {
      await commentStorage.delete(commentToDelete);
      await loadComments();
    } catch (e) {
      console.error("Failed to delete comment", e);
    } finally {
      setCommentToDelete(null);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Add Comment Form */}
      <div className="bg-white dark:bg-[#303030] rounded-lg p-4 border border-gray-200 dark:border-[#404040]">
        <TextArea
          placeholder="Write a comment..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          rows={3}
          className="min-h-[80px]"
        />
        <div className="flex justify-end mt-3">
          <Button
            variant="primary"
            size="sm"
            onClick={handleAddComment}
            disabled={!newComment.trim() || isSubmitting}
          >
            Comment
          </Button>
        </div>
      </div>

      {/* Comments List */}
      {comments.length > 0 ? (
        <div className="space-y-3">
          {comments.map((comment) => (
            <div
              key={comment.id}
              className="bg-white rounded-lg p-4 border border-gray-200"
            >
              <div className="flex items-start justify-between mb-2">
                <UserInfo
                  user={{
                    name: comment.userName,
                    avatar: comment.userAvatar,
                  }}
                  size="sm"
                />
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500">
                    {formatDate(comment.createdAt)}
                  </span>
                  {comment.userId === currentUser.id && (
                    <button
                      onClick={() => handleDeleteComment(comment.id)}
                      className="text-red-500 hover:text-red-600 transition-colors p-1"
                      title="Delete"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
              <p className="text-sm text-gray-700 whitespace-pre-wrap ml-10">
                {comment.content}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-6">
          <p className="text-gray-500 text-sm">No comments yet</p>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={!!commentToDelete}
        onClose={() => setCommentToDelete(null)}
        onConfirm={confirmDeleteComment}
        title="Delete Comment"
        message="Are you sure you want to delete this comment? This action cannot be undone."
        confirmText="Delete"
        isDanger={true}
      />
    </div>
  );
};

CommentSection.propTypes = {
  taskId: PropTypes.string.isRequired,
  currentUser: PropTypes.object.isRequired,
  className: PropTypes.string,
};
