import React, { useState, useEffect } from 'react';
import axios from 'axios'; 

const Home = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    console.log("Logged in user data:", user);
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [posts, setPosts] = useState([]); 
    const [image, setImage] = useState(null);


    const fetchPosts = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:5000/api/posts', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPosts(response.data); 
        } catch (error) {
            console.error("Error fetching posts:", error);
        }
    };

    useEffect(() => {
        fetchPosts();
    }, []);

  const handlePublish = async (e) => {
  e.preventDefault();
  try {
    const token = localStorage.getItem('token');

    const formData = new FormData();
    formData.append('title', title);
    formData.append('content', content);
    if (user) {
      formData.append('username', user.username);
    }
    
    if (image) {
      formData.append('coverImage', image); 
    }

    await axios.post('http://localhost:5000/api/posts', formData, { 
      headers: { 
        Authorization: "Bearer " + token,
        'Content-Type': 'multipart/form-data' 
      } 
    });

    alert("Post Published Successfully!");
    setTitle('');
    setContent('');
    setImage(null); 
    fetchPosts();
  } catch (error) {
    console.error("Error publishing post", error);
    alert("Failed to publish post.");
  }
};
const handleLogout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');

  alert("Logged out successfully!");
  window.location.href = '/login'; 
};

 const handleDelete = async (postId) => {
  if (window.confirm("Are you sure you want to delete this post?")) {
    try {
      const token = localStorage.getItem('token');
      
      await axios.delete(`http://localhost:5000/api/posts/${postId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      fetchPosts();
    } catch (error) {
      console.error("Error deleting post", error);
    }
  }
};

    return (
        <div className="dashboard-container" style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>

            <h2>Create a New Blog Post</h2>
            <button 
  onClick={handleLogout} 
  style={{ 
    padding: '8px 16px', 
    backgroundColor: '#dc3545', 
    color: 'white', 
    border: 'none', 
    borderRadius: '4px', 
    cursor: 'pointer', 
    marginBottom: '20px' 
  }}
>
  Logout
</button>
{user && <h3 style={{ color: '#555' }}>Welcome, {user.username || user.email}! 👋</h3>}
            
            <form onSubmit={handlePublish}>
                <div style={{ marginBottom: '10px' }}>
                    <label>Title:</label>
                    <input 
                        type="text" 
                        value={title} 
                        onChange={(e) => setTitle(e.target.value)} 
                        required 
                        style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                    />
                </div>

                <div style={{ marginBottom: '10px' }}>
                    <label>Content:</label>
                    <textarea 
                        value={content} 
                        onChange={(e) => setContent(e.target.value)} 
                        required
                        style={{ width: '100%', padding: '8px', marginTop: '5px', height: '120px' }}
                    />
                </div>
                <div style={{ marginBottom: '15px' }}>
                    <label>Cover Image:</label>
                    <input 
    type="file" 
    accept="image/*" 
    onChange={(e) => setImage(e.target.files[0])} 
    style={{ display: 'block', marginTop: '5px' }}
  />
</div>
                <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#28a745', color: 'white', border: 'none', cursor: 'pointer' }}>
                    Publish Post
                </button>
            </form>

            <hr style={{ margin: '30px 0' }} />
            
            <h3>Your Personal Feed</h3>
            
            <div className="feed-container">
                {posts.length === 0 ? (
                    <p>No blog posts available right now. Let's create one later!</p>
                ) : (
                    posts.map((post) => (
                        <div key={post._id} style={{ border: '1px solid #ddd', padding: '15px', margin: '15px 0', borderRadius: '5px', backgroundColor: '#f9f9f9' }}>
                            <h4 style={{ margin: '0 0 10px 0', color: '#333' }}>{post.title}</h4>
                            {post.coverImage && (
  <img 
    src={`http://localhost:5000/${post.coverImage}`} 
    alt="Cover" 
    style={{ width: '100%', maxHeight: '300px', objectFit: 'cover', borderRadius: '4px', marginBottom: '10px' }} 
  />
)}
                            <p style={{ color: '#555', lineHeight: '1.5' }}>{post.content}</p>
                            <small style={{ color: '#888' }}>
                                Published on: {new Date(post.createdAt).toLocaleDateString()}
                                <p style={{ fontSize: '14px', color: '#666', fontStyle: 'italic' }}>
  By: {post.username || "Unknown"}
</p>
                            </small>
                            
                            <div style={{ marginTop: '10px' }}>
                                <button 
                                    onClick={() => handleDelete(post._id)}
                                    style={{ padding: '5px 10px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer' }}
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
            
        </div>
    );
};

export default Home;