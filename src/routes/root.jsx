import React, { useState, useRef, useEffect } from 'react';
import { FileText, Image as ImageIcon, Download, Mail, Plus, Edit2, Trash2, Eye } from 'lucide-react';

const ArticleBuilder = () => {
  const [articles, setArticles] = useState([]);
  const [currentArticle, setCurrentArticle] = useState(null);
  const [view, setView] = useState('dashboard');
  const [editMode, setEditMode] = useState(false);

  // Article structure
  const emptyArticle = {
    id: Date.now(),
    cover: {
      logo: null,
      mainImage: null,
      date: '',
      headline: ''
    },
    interior: [],
    backMatter: {
      sections: []
    }
  };

  const [formData, setFormData] = useState(emptyArticle);

  // Load articles from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('articles');
    if (saved) {
      setArticles(JSON.parse(saved));
    }
  }, []);

  // Save articles to localStorage
  useEffect(() => {
    if (articles.length > 0) {
      localStorage.setItem('articles', JSON.stringify(articles));
    }
  }, [articles]);

  const handleImageUpload = (e, section, field) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (section === 'cover') {
          setFormData(prev => ({
            ...prev,
            cover: { ...prev.cover, [field]: reader.result }
          }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const addInteriorArticle = () => {
    setFormData(prev => ({
      ...prev,
      interior: [...prev.interior, {
        id: Date.now(),
        heroImage: null,
        date: '',
        title: '',
        content: '',
        interiorImage: null,
        additionalContent: ''
      }]
    }));
  };

  const updateInteriorArticle = (id, field, value) => {
    setFormData(prev => ({
      ...prev,
      interior: prev.interior.map(article =>
        article.id === id ? { ...article, [field]: value } : article
      )
    }));
  };

  const removeInteriorArticle = (id) => {
    setFormData(prev => ({
      ...prev,
      interior: prev.interior.filter(article => article.id !== id)
    }));
  };

  const addBackMatterSection = () => {
    setFormData(prev => ({
      ...prev,
      backMatter: {
        ...prev.backMatter,
        sections: [...prev.backMatter.sections, {
          id: Date.now(),
          text: '',
          image: null
        }]
      }
    }));
  };

  const updateBackMatterSection = (id, field, value) => {
    setFormData(prev => ({
      ...prev,
      backMatter: {
        ...prev.backMatter,
        sections: prev.backMatter.sections.map(section =>
          section.id === id ? { ...section, [field]: value } : section
        )
      }
    }));
  };

  const removeBackMatterSection = (id) => {
    setFormData(prev => ({
      ...prev,
      backMatter: {
        ...prev.backMatter,
        sections: prev.backMatter.sections.filter(section => section.id !== id)
      }
    }));
  };

  const saveArticle = () => {
    if (editMode) {
      setArticles(prev => prev.map(art => art.id === formData.id ? formData : art));
    } else {
      setArticles(prev => [...prev, formData]);
    }
    setFormData(emptyArticle);
    setView('dashboard');
    setEditMode(false);
  };

  const deleteArticle = (id) => {
    setArticles(prev => prev.filter(art => art.id !== id));
  };

  const editArticle = (article) => {
    setFormData(article);
    setEditMode(true);
    setView('editor');
  };

  const exportAsHTML = (article) => {
    const html = generateHTML(article);
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `article-${article.id}.html`;
    a.click();
  };

  const generateHTML = (article) => {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${article.cover.headline}</title>
  <style>
    body { font-family: Georgia, serif; max-width: 800px; margin: 0 auto; padding: 20px; }
    .cover { text-align: center; margin-bottom: 40px; }
    .cover img { max-width: 100%; height: auto; }
    .cover-logo { max-width: 200px; margin-bottom: 20px; }
    .cover-date { color: #666; margin: 20px 0; }
    .cover-headline { font-size: 2.5em; font-weight: bold; margin: 20px 0; }
    .article { margin: 40px 0; }
    .hero-image { width: 100%; height: auto; margin-bottom: 20px; }
    .article-date { color: #666; font-style: italic; }
    .article-title { font-size: 2em; margin: 10px 0; }
    .article-content { line-height: 1.6; margin: 20px 0; }
    .interior-image { max-width: 100%; height: auto; margin: 20px 0; }
    .back-matter { margin-top: 60px; border-top: 2px solid #333; padding-top: 40px; }
  </style>
</head>
<body>
  <div class="cover">
    ${article.cover.logo ? `<img src="${article.cover.logo}" alt="Logo" class="cover-logo">` : ''}
    ${article.cover.mainImage ? `<img src="${article.cover.mainImage}" alt="Cover">` : ''}
    <div class="cover-date">${article.cover.date}</div>
    <h1 class="cover-headline">${article.cover.headline}</h1>
  </div>

  ${article.interior.map(art => `
    <div class="article">
      ${art.heroImage ? `<img src="${art.heroImage}" alt="Hero" class="hero-image">` : ''}
      <div class="article-date">${art.date}</div>
      <h2 class="article-title">${art.title}</h2>
      <div class="article-content">${art.content}</div>
      ${art.interiorImage ? `<img src="${art.interiorImage}" alt="Interior" class="interior-image">` : ''}
      <div class="article-content">${art.additionalContent}</div>
    </div>
  `).join('')}

  <div class="back-matter">
    ${article.backMatter.sections.map(section => `
      <div class="back-section">
        <p>${section.text}</p>
        ${section.image ? `<img src="${section.image}" alt="Back matter">` : ''}
      </div>
    `).join('')}
  </div>
</body>
</html>`;
  };

  if (view === 'dashboard') {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800">Publication Dashboard</h1>
            <button
              onClick={() => { setFormData({ ...emptyArticle, id: Date.now() }); setView('editor'); setEditMode(false); }}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:bg-blue-700"
            >
              <Plus size={20} /> New Article
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map(article => (
              <div key={article.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                {article.cover.mainImage && (
                  <img src={article.cover.mainImage} alt="Cover" className="w-full h-48 object-cover" />
                )}
                <div className="p-4">
                  <h3 className="font-bold text-xl mb-2">{article.cover.headline || 'Untitled'}</h3>
                  <p className="text-gray-600 text-sm mb-4">{article.cover.date}</p>
                  <p className="text-gray-700 text-sm mb-4">
                    {article.interior.length} article{article.interior.length !== 1 ? 's' : ''}
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => editArticle(article)}
                      className="flex-1 bg-blue-500 text-white px-3 py-2 rounded flex items-center justify-center gap-1 hover:bg-blue-600"
                    >
                      <Edit2 size={16} /> Edit
                    </button>
                    <button
                      onClick={() => exportAsHTML(article)}
                      className="flex-1 bg-green-500 text-white px-3 py-2 rounded flex items-center justify-center gap-1 hover:bg-green-600"
                    >
                      <Download size={16} /> Export
                    </button>
                    <button
                      onClick={() => deleteArticle(article.id)}
                      className="bg-red-500 text-white px-3 py-2 rounded flex items-center justify-center hover:bg-red-600"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {articles.length === 0 && (
            <div className="text-center py-20">
              <FileText size={64} className="mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600 text-lg">No articles yet. Create your first publication!</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">
            {editMode ? 'Edit Article' : 'Create New Article'}
          </h1>
          <button
            onClick={() => { setView('dashboard'); setFormData(emptyArticle); setEditMode(false); }}
            className="bg-gray-500 text-white px-6 py-3 rounded-lg hover:bg-gray-600"
          >
            Back to Dashboard
          </button>
        </div>

        {/* Cover Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-2xl font-bold mb-4 text-gray-800">Cover</h2>
          
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Publication Logo</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleImageUpload(e, 'cover', 'logo')}
              className="w-full p-2 border rounded"
            />
            {formData.cover.logo && (
              <img src={formData.cover.logo} alt="Logo" className="mt-2 h-20 object-contain" />
            )}
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Cover Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleImageUpload(e, 'cover', 'mainImage')}
              className="w-full p-2 border rounded"
            />
            {formData.cover.mainImage && (
              <img src={formData.cover.mainImage} alt="Cover" className="mt-2 max-h-64 object-cover rounded" />
            )}
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Date</label>
            <input
              type="text"
              value={formData.cover.date}
              onChange={(e) => setFormData(prev => ({ ...prev, cover: { ...prev.cover, date: e.target.value } }))}
              className="w-full p-2 border rounded"
              placeholder="January 2025"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Headline</label>
            <input
              type="text"
              value={formData.cover.headline}
              onChange={(e) => setFormData(prev => ({ ...prev, cover: { ...prev.cover, headline: e.target.value } }))}
              className="w-full p-2 border rounded"
              placeholder="Main Headline"
            />
          </div>
        </div>

        {/* Interior Articles */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-gray-800">Interior Articles</h2>
            <button
              onClick={addInteriorArticle}
              className="bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-blue-700"
            >
              <Plus size={20} /> Add Article
            </button>
          </div>

          {formData.interior.map((article, index) => (
            <div key={article.id} className="border-t pt-6 mt-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-700">Article {index + 1}</h3>
                <button
                  onClick={() => removeInteriorArticle(article.id)}
                  className="text-red-600 hover:text-red-800"
                >
                  <Trash2 size={20} />
                </button>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Hero Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        updateInteriorArticle(article.id, 'heroImage', reader.result);
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="w-full p-2 border rounded"
                />
                {article.heroImage && (
                  <img src={article.heroImage} alt="Hero" className="mt-2 max-h-64 w-full object-cover rounded" />
                )}
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Date</label>
                <input
                  type="text"
                  value={article.date}
                  onChange={(e) => updateInteriorArticle(article.id, 'date', e.target.value)}
                  className="w-full p-2 border rounded"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Title</label>
                <input
                  type="text"
                  value={article.title}
                  onChange={(e) => updateInteriorArticle(article.id, 'title', e.target.value)}
                  className="w-full p-2 border rounded"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Content</label>
                <textarea
                  value={article.content}
                  onChange={(e) => updateInteriorArticle(article.id, 'content', e.target.value)}
                  className="w-full p-2 border rounded h-32"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Interior Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        updateInteriorArticle(article.id, 'interiorImage', reader.result);
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="w-full p-2 border rounded"
                />
                {article.interiorImage && (
                  <img src={article.interiorImage} alt="Interior" className="mt-2 max-h-64 object-cover rounded" />
                )}
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Additional Content</label>
                <textarea
                  value={article.additionalContent}
                  onChange={(e) => updateInteriorArticle(article.id, 'additionalContent', e.target.value)}
                  className="w-full p-2 border rounded h-32"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Back Matter */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-gray-800">Back Matter</h2>
            <button
              onClick={addBackMatterSection}
              className="bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-blue-700"
            >
              <Plus size={20} /> Add Section
            </button>
          </div>

          {formData.backMatter.sections.map((section, index) => (
            <div key={section.id} className="border-t pt-4 mt-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-gray-700">Section {index + 1}</h3>
                <button
                  onClick={() => removeBackMatterSection(section.id)}
                  className="text-red-600 hover:text-red-800"
                >
                  <Trash2 size={20} />
                </button>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Text</label>
                <textarea
                  value={section.text}
                  onChange={(e) => updateBackMatterSection(section.id, 'text', e.target.value)}
                  className="w-full p-2 border rounded h-24"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        updateBackMatterSection(section.id, 'image', reader.result);
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="w-full p-2 border rounded"
                />
                {section.image && (
                  <img src={section.image} alt="Back matter" className="mt-2 max-h-48 object-cover rounded" />
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-4">
          <button
            onClick={saveArticle}
            className="flex-1 bg-green-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-green-700"
          >
            {editMode ? 'Update Article' : 'Save Article'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ArticleBuilder;