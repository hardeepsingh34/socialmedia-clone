const postModel = require('../models/post.model');
const userModel = require('../models/user.model');

exports.createPost = async (req,res,next)=>{
let createdpost = await postModel.create({
  postText:'hii this is hardeepkmn',
  user:'6889be61da922f68d22f2f72',
})
let user = await userModel.findById({_id:'6889be61da922f68d22f2f72'})

console.log(user.posts);
user.posts.push(createdpost._id);
await user.save();

res.send('done');

}

exports.allUserPosts = async (req, res, next) => {
  try {
    const posts = await postModel
      .find()                     // ✅ fetch all posts
      .populate('user');          // ✅ populate user field
     console.log("these are posts ", posts);
    res.status(200).json(posts);
  } catch (err) {
    console.error("Error fetching posts:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// Toggle like on a post and emit a notification when liked
exports.toggleLike = async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.user._id;

    const post = await postModel.findById(postId);
    if (!post) return res.status(404).json({ message: "Post not found" });

    // ensure likes is an array
    if (!Array.isArray(post.likes)) post.likes = [];

    const idx = post.likes.findIndex((id) => id.toString() === userId.toString());
    let likedNow = false;

    if (idx > -1) {
      // already liked -> remove
      post.likes.splice(idx, 1);
    } else {
      // not liked -> add
      post.likes.push(userId);
      likedNow = true;
    }

    await post.save();

    // populate user field for returned object
    const updatedPost = await postModel.findById(postId).populate("user");

    // Emit notification to post owner if liked and owner != liker
    const ownerId = updatedPost.user && updatedPost.user._id ? updatedPost.user._id.toString() : null;
    if (likedNow && ownerId && ownerId !== userId.toString()) {
      try {
        if (global.io) {
          const payload = {
            type: "like",
            from: req.user.username || userId,
            postId: updatedPost._id,
            message: `${req.user.username || "Someone"} liked your post`,
            timestamp: Date.now(),
          };
          global.io.to(ownerId).emit("notification", payload);
        }
      } catch (emitErr) {
        console.error("Notification emit error:", emitErr);
      }
    }

    return res.status(200).json(updatedPost);
  } catch (err) {
    console.error("toggleLike error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};
