import React, { useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { UserDataContext } from "../../context/UserContext";

export default function Profile() {
  const { user } = useContext(UserDataContext);
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [profileData, setProfileData] = useState(null);

  useEffect(() => {
    // Fetch the authenticated user's profile + posts from backend
    const fetchProfileAndPosts = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_BASE_URL}/user/userposts`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        // res.data is the user object with populated posts
        setProfileData(res.data);
        setPosts((res.data?.posts || []).slice().reverse());
      } catch (err) {
        console.error("Error fetching profile posts:", err);
      }
    };
    fetchProfileAndPosts();
    console.log(posts);
  }, []);

  const toggleLike = async (postId) => {
  const currentUserId = user?._id || profileData?._id;

  // snapshot for rollback
  const prev = posts;

  // optimistic update
  const optimistic = posts.map((p) => {
    if (p._id !== postId) return p;
    const hasLiked = Array.isArray(p.likes) && p.likes.includes(currentUserId);
    const newLikes = hasLiked ? p.likes.filter((id) => id !== currentUserId) : [...(p.likes || []), currentUserId];
    return { ...p, likes: newLikes };
  });
  setPosts(optimistic);

  try {
    const res = await axios.post(
      `${import.meta.env.VITE_BASE_URL}/post/${postId}/like`,
      {},
      { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
    );

    const updated = res.data;
    // replace the post with server-provided post (server returns populated post)
    setPosts((prevPosts) => prevPosts.map((p) => (p._id === updated._id ? updated : p)));
  } catch (err) {
    console.error("Like failed:", err);
    // rollback
    setPosts(prev);
  }
};

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-all duration-300 p-6">
      <div className="max-w-4xl mx-auto mt-10 p-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 flex flex-col md:flex-row items-center md:items-start gap-6">
          <div className="flex-shrink-0">
            <img
              src="https://images.pexels.com/photos/68507/spring-flowers-flowers-collage-floral-68507.jpeg"
              alt="Avatar"
              className="w-36 h-36 rounded-full border-4 border-indigo-500/20 shadow-lg"
            />
          </div>

          <div className="flex-1 w-full">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{user?.username}</h1>
                <p className="text-sm text-gray-500 dark:text-gray-300">{user?.email}</p>
              </div>

              <div className="mt-2">
                <button
                  onClick={() => navigate("/addpost")}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-full shadow hover:opacity-90 transition"
                >
                  Add Post
                </button>
              </div>
            </div>

            <p className="mt-4 text-gray-700 dark:text-gray-300">
              Traveler. Developer. Lover of coffee and long code sessions. Sharing photos and stories from around the world.
            </p>

            <div className="mt-6 grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-xl font-semibold text-gray-900 dark:text-white">120</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Posts</div>
              </div>
              <div>
                <div className="text-xl font-semibold text-gray-900 dark:text-white">4.5k</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Followers</div>
              </div>
              <div>
                <div className="text-xl font-semibold text-gray-900 dark:text-white">380</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Following</div>
              </div>
            </div>
          </div>
        </div>

        {/* Example posts grid */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {posts.length === 0 ? (
            <div className="col-span-full text-center text-gray-600 dark:text-gray-300">No posts yet.</div>
          ) : (
            posts?.map((p) => (
              <div key={p._id} className="bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow-md">
                {(
                 <img
  src={
    p.image
      ? p.image
      : p.imageId
      ? `${import.meta.env.VITE_BASE_URL}/user/image/${p.imageId}`
      : "/default-image.jpg"
  }
  alt={p.imageText || "Post image"}
  className="w-full h-48 object-cover"
/>

                )}
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white">{p.imageText || "No title"}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">{p.description || ""}</p>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="text-sm text-gray-600 dark:text-gray-300">{(p.likes || []).length} likes</div>
                    <button
                      onClick={() => toggleLike(p._id)}
                      className={`px-3 py-1 rounded-full text-sm ${Array.isArray(p.likes) && p.likes.includes(user?._id) ? 'bg-pink-500 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'}`}
                    >
                      {Array.isArray(p.likes) && p.likes.includes(user?._id) ? 'Liked' : 'Like'}
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
 
