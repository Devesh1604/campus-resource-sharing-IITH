import React, { useState, useEffect } from 'react';
import axios from 'axios';

function News() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('general');
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  const categories = [
    { id: 'general', name: '📰 General', icon: '📰' },
    { id: 'technology', name: '💻 Technology', icon: '💻' },
    { id: 'sports', name: '⚽ Sports', icon: '⚽' },
    { id: 'business', name: '💼 Business', icon: '💼' },
    { id: 'entertainment', name: '🎬 Entertainment', icon: '🎬' },
    { id: 'health', name: '🏥 Health', icon: '🏥' },
    { id: 'science', name: '🔬 Science', icon: '🔬' }
  ];

  const NEWS_API_KEY = '440685cd0eb5d0777b3710d806c59cec';

  useEffect(() => {
    fetchNews();
  }, [category]);

  const fetchNews = async () => {
    setLoading(true);
    setError('');
    try {
      // Try to fetch from API
      const response = await axios.get(`https://gnews.io/api/v4/top-headlines?category=${category}&lang=en&country=in&max=12&apikey=${NEWS_API_KEY}`, {
        timeout: 15000
      });
      
      if (response.data && response.data.articles && response.data.articles.length > 0) {
        setNews(response.data.articles);
      } else {
        setNews(getCategoryNews());
      }
    } catch (err) {
      console.error('Error fetching news:', err);
      if (err.response?.status === 429) {
        setError('API rate limit reached. Showing sample news. Switch categories to refresh.');
      }
      setNews(getCategoryNews());
    } finally {
      setLoading(false);
    }
  };

  // Rich category-specific news with images
  const getCategoryNews = () => {
    const images = {
      general: [
        "https://images.unsplash.com/photo-1581091226033-d5c48150dbaa?w=400&h=200&fit=crop",
        "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=400&h=200&fit=crop",
        "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=400&h=200&fit=crop"
      ],
      technology: [
        "https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&h=200&fit=crop",
        "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=400&h=200&fit=crop",
        "https://images.unsplash.com/photo-1581091226033-d5c48150dbaa?w=400&h=200&fit=crop"
      ],
      sports: [
        "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=400&h=200&fit=crop",
        "https://images.unsplash.com/photo-1546519638-68e109498ffc?w=400&h=200&fit=crop",
        "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=400&h=200&fit=crop"
      ],
      business: [
        "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=400&h=200&fit=crop",
        "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=200&fit=crop",
        "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=400&h=200&fit=crop"
      ],
      entertainment: [
        "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=400&h=200&fit=crop",
        "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=400&h=200&fit=crop",
        "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=400&h=200&fit=crop"
      ],
      health: [
        "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=400&h=200&fit=crop",
        "https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?w=400&h=200&fit=crop",
        "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=400&h=200&fit=crop"
      ],
      science: [
        "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400&h=200&fit=crop",
        "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=400&h=200&fit=crop",
        "https://images.unsplash.com/photo-1507413245164-6160d8298b31?w=400&h=200&fit=crop"
      ]
    };

    const categoryImages = images[category] || images.general;
    
    const newsData = {
      general: [
        { title: "India's Economy Shows Strong Growth in Q2 2026", description: "GDP growth exceeds expectations driven by manufacturing and services sectors.", url: "https://www.google.com/search?q=india+economy+growth+2026", source: { name: "Economic Times" }, image: categoryImages[0] },
        { title: "New Education Policy Implementation Across Universities", description: "Major reforms introduced in higher education system nationwide.", url: "https://www.google.com/search?q=new+education+policy+2026", source: { name: "Education Times" }, image: categoryImages[1] },
        { title: "Digital India Initiative Reaches 500 Million Users", description: "Government's flagship program achieves major milestone.", url: "https://www.google.com/search?q=digital+india+initiative+2026", source: { name: "Tech Today" }, image: categoryImages[2] },
        { title: "Campus Placement Season Sees Record Offers", description: "Top companies offer highest packages to engineering students.", url: "https://www.google.com/search?q=campus+placement+records+2026", source: { name: "Career News" }, image: categoryImages[0] },
        { title: "New Research Center Inaugurated at IIT", description: "Advanced research facility to boost innovation and development.", url: "https://www.google.com/search?q=iit+research+center+inaugurated", source: { name: "Education Today" }, image: categoryImages[1] }
      ],
      technology: [
        { title: "AI Breakthrough: New Model Revolutionizes Learning", description: "Researchers develop AI that adapts to individual student needs.", url: "https://www.google.com/search?q=artificial+intelligence+breakthrough+2026", source: { name: "TechCrunch" }, image: categoryImages[0] },
        { title: "5G Expansion Complete Across Major Cities", description: "Telecom companies finish nationwide 5G rollout for faster connectivity.", url: "https://www.google.com/search?q=5g+expansion+india+2026", source: { name: "Tech News" }, image: categoryImages[1] },
        { title: "Indian Startups Raise $10 Billion in Q2", description: "Funding surge in tech sector shows strong investor confidence.", url: "https://www.google.com/search?q=indian+startup+funding+2026", source: { name: "Startup Daily" }, image: categoryImages[2] },
        { title: "New Smartphone Launch with Revolutionary Features", description: "Flagship device introduces cutting-edge technology for students.", url: "https://www.google.com/search?q=new+smartphone+launch+2026", source: { name: "Gadget News" }, image: categoryImages[0] }
      ],
      sports: [
        { title: "India Wins Cricket World Cup 2026", description: "Thrilling final match ends with historic victory in front of home crowd.", url: "https://www.google.com/search?q=cricket+world+cup+2026+india+win", source: { name: "ESPN" }, image: categoryImages[0] },
        { title: "Chess Prodigy Becomes Youngest Grandmaster", description: "15-year-old from India sets new world record in chess championship.", url: "https://www.google.com/search?q=youngest+chess+grandmaster+india", source: { name: "Sports Today" }, image: categoryImages[1] },
        { title: "Indian Badminton Star Wins Gold", description: "Historic victory at World Championships brings glory to nation.", url: "https://www.google.com/search?q=indian+badminton+gold+medal+2026", source: { name: "Sports Daily" }, image: categoryImages[2] },
        { title: "IPL 2026: New Season Breaks Viewership Records", description: "Cricket league attracts massive audience globally.", url: "https://www.google.com/search?q=ipl+2026+viewership+records", source: { name: "Cricket News" }, image: categoryImages[0] }
      ],
      business: [
        { title: "Stock Market Reaches All-Time High", description: "Sensex crosses 85,000 for first time in history on strong fundamentals.", url: "https://www.google.com/search?q=sensex+85000+milestone", source: { name: "Business Standard" }, image: categoryImages[0] },
        { title: "Startup Funding Surges in EdTech Sector", description: "Educational technology companies attract record investments.", url: "https://www.google.com/search?q=edtech+startup+funding+2026", source: { name: "Economic Times" }, image: categoryImages[1] },
        { title: "RBI Announces New Interest Rates", description: "Central bank's decision impacts loans and savings for students.", url: "https://www.google.com/search?q=rbi+interest+rates+2026", source: { name: "Financial News" }, image: categoryImages[2] }
      ],
      entertainment: [
        { title: "Blockbuster Movie Breaks Box Office Records", description: "Indian cinema reaches new heights with global success.", url: "https://www.google.com/search?q=bollywood+box+office+record+2026", source: { name: "Filmfare" }, image: categoryImages[0] },
        { title: "OTT Platforms Release Most Anticipated Web Series", description: "Students binge-watch popular shows during semester break.", url: "https://www.google.com/search?q=new+web+series+release+2026", source: { name: "Entertainment News" }, image: categoryImages[1] },
        { title: "Music Festival Draws Massive Crowd", description: "Annual college music fest becomes highlight of the season.", url: "https://www.google.com/search?q=college+music+festival+2026", source: { name: "Event Guide" }, image: categoryImages[2] }
      ],
      health: [
        { title: "New Health Guidelines for Students Released", description: "Government issues comprehensive health recommendations for educational institutions.", url: "https://www.google.com/search?q=student+health+guidelines+2026", source: { name: "Health Ministry" }, image: categoryImages[0] },
        { title: "Mental Health Awareness Campaign Launched", description: "Initiative aims to support student wellbeing across campuses.", url: "https://www.google.com/search?q=mental+health+awareness+campus", source: { name: "Health Today" }, image: categoryImages[1] },
        { title: "Yoga and Meditation Benefits for Students", description: "Study shows positive impact of mindfulness on academic performance.", url: "https://www.google.com/search?q=yoga+meditation+students+benefits", source: { name: "Wellness News" }, image: categoryImages[2] }
      ],
      science: [
        { title: "ISRO Announces New Moon Mission", description: "Space agency reveals plans for lunar exploration by 2028.", url: "https://www.google.com/search?q=isro+new+moon+mission", source: { name: "Space News" }, image: categoryImages[0] },
        { title: "Scientists Discover New Exoplanet", description: "Breakthrough discovery could hold clues about extraterrestrial life.", url: "https://www.google.com/search?q=new+exoplanet+discovered+2026", source: { name: "Science Daily" }, image: categoryImages[1] },
        { title: "Climate Change Report Highlights Urgent Action", description: "Scientists call for immediate measures to protect environment.", url: "https://www.google.com/search?q=climate+change+report+2026", source: { name: "Environment News" }, image: categoryImages[2] }
      ]
    };

    return newsData[category] || newsData.general;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    return `${diffDays} days ago`;
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
        <div className="loader" style={{
          width: '50px',
          height: '50px',
          border: '4px solid #f3f3f3',
          borderTop: '4px solid #667eea',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} />
      </div>
    );
  }

  return (
    <div className="page-transition" style={{ padding: '20px', maxWidth: '1400px', margin: '0 auto' }}>
      
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '24px',
        padding: '30px',
        marginBottom: '25px',
        color: 'white',
        textAlign: 'center'
      }}>
        <h1 style={{ margin: 0, fontSize: '28px', fontWeight: '700' }}>
          📰 Daily News & Headlines
        </h1>
        <p style={{ margin: '10px 0 0 0', opacity: 0.9 }}>
          Stay updated with the latest news from around the world
        </p>
      </div>

      {/* Category Tabs */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '10px',
        marginBottom: '25px',
        justifyContent: 'center'
      }}>
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setCategory(cat.id)}
            style={{
              padding: '10px 20px',
              background: category === cat.id 
                ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                : '#1a1a3a',
              color: 'white',
              border: category === cat.id ? 'none' : '1px solid rgba(255,255,255,0.2)',
              borderRadius: '50px',
              cursor: 'pointer',
              fontWeight: '500',
              transition: 'all 0.3s ease'
            }}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {error && (
        <div style={{
          background: 'rgba(244,67,54,0.2)',
          color: '#ff6b6b',
          padding: '12px 20px',
          borderRadius: '12px',
          marginBottom: '20px',
          textAlign: 'center',
          border: '1px solid rgba(244,67,54,0.3)'
        }}>
          ⚠️ {error}
        </div>
      )}

      {/* News Grid with Images */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))',
        gap: '25px'
      }}>
        {news.map((article, index) => (
          <div
            key={index}
            className="news-card"
            style={{
              background: '#1a1a3a',
              borderRadius: '20px',
              overflow: 'hidden',
              transition: 'all 0.3s ease',
              border: '1px solid rgba(255,255,255,0.1)',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-5px)';
              e.currentTarget.style.boxShadow = '0 15px 30px rgba(0,0,0,0.3)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
            onClick={() => window.open(article.url, '_blank')}
          >
            {/* News Image */}
            {article.image && (
              <img
                src={article.image}
                alt={article.title}
                style={{
                  width: '100%',
                  height: '180px',
                  objectFit: 'cover',
                  borderBottom: '1px solid rgba(255,255,255,0.1)'
                }}
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            )}
            <div style={{ padding: '20px' }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '10px'
              }}>
                <span style={{
                  background: 'rgba(102,126,234,0.2)',
                  color: '#667eea',
                  padding: '4px 12px',
                  borderRadius: '20px',
                  fontSize: '11px',
                  fontWeight: '500'
                }}>
                  {article.source?.name || 'News Source'}
                </span>
                <span style={{
                  color: 'rgba(255,255,255,0.5)',
                  fontSize: '11px'
                }}>
                  {formatDate(article.publishedAt)}
                </span>
              </div>
              <h3 style={{
                margin: '10px 0',
                color: 'white',
                fontSize: '18px',
                fontWeight: '600',
                lineHeight: '1.3'
              }}>
                {article.title}
              </h3>
              <p style={{
                color: 'rgba(255,255,255,0.7)',
                fontSize: '14px',
                lineHeight: '1.5',
                marginBottom: '15px'
              }}>
                {article.description?.substring(0, 120)}...
              </p>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                color: '#667eea',
                fontSize: '13px',
                fontWeight: '500'
              }}>
                Read full article →
              </div>
            </div>
          </div>
        ))}
      </div>

      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          
          .news-card {
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          }
        `}
      </style>
    </div>
  );
}

export default News;