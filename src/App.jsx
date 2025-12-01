import React, { useState, useEffect, useCallback } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ChevronLeft, ChevronRight, ArrowUpDown } from 'lucide-react';

const API_BASE = 'https://autobizz-425913.uc.r.appspot.com';

export default function App() {
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Filters - Set to current month
  const today = new Date();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
  const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  
  const [startDate, setStartDate] = useState(firstDay.toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(lastDay.toISOString().split('T')[0]);
  const [priceMin, setPriceMin] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('asc');
  
  // Data
  const [totalSales, setTotalSales] = useState([]);
  const [sales, setSales] = useState([]);
  const [pagination, setPagination] = useState({ before: '', after: '' });
  const [currentPage, setCurrentPage] = useState(1);
  
  // Cache
  const [cache, setCache] = useState({});

  // Get authorization token
  useEffect(() => {
    const getToken = async () => {
      try {
        console.log('Fetching authorization token...');
        const response = await fetch(`${API_BASE}/getAuthorize`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tokenType: 'frontEndTest' })
        });
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('Token received:', data);
        setToken(data.token);
      } catch (err) {
        console.error('Token error:', err);
        setError(`Failed to get authorization token: ${err.message}`);
      }
    };
    getToken();
  }, []);

  // Fetch sales data
  const fetchSales = useCallback(async (beforeToken = '', afterToken = '') => {
    if (!token) {
      console.log('No token available yet');
      return;
    }
    
    const cacheKey = `${startDate}-${endDate}-${priceMin}-${email}-${phone}-${sortBy}-${sortOrder}-${beforeToken}-${afterToken}`;
    
    if (cache[cacheKey]) {
      console.log('Using cached data');
      const cached = cache[cacheKey];
      setTotalSales(cached.totalSales);
      setSales(cached.sales);
      setPagination(cached.pagination);
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const params = new URLSearchParams({
        startDate,
        endDate,
        priceMin: priceMin || '',
        email: email || '',
        phone: phone || '',
        sortBy,
        sortOrder,
        before: beforeToken || '',
        after: afterToken || ''
      });
      
      console.log('Fetching sales data with params:', params.toString());
      
      const response = await fetch(`${API_BASE}/sales?${params}`, {
        headers: { 'X-AUTOBIZZ-TOKEN': token }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Sales data received:', data);
      
      setTotalSales(data.results.TotalSales || []);
      setSales(data.results.Sales || []);
      setPagination(data.pagination || { before: '', after: '' });
      
      setCache(prev => ({
        ...prev,
        [cacheKey]: {
          totalSales: data.results.TotalSales || [],
          sales: data.results.Sales || [],
          pagination: data.pagination || { before: '', after: '' }
        }
      }));
    } catch (err) {
      console.error('Fetch error:', err);
      setError(`Failed to fetch sales data: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [token, startDate, endDate, priceMin, email, phone, sortBy, sortOrder, cache]);

  useEffect(() => {
    if (token) {
      fetchSales();
      setCurrentPage(1);
    }
  }, [token, startDate, endDate, priceMin, email, phone, sortBy, sortOrder]);

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const handlePrevPage = () => {
    if (pagination.before) {
      fetchSales(pagination.before, '');
      setCurrentPage(prev => prev - 1);
    }
  };

  const handleNextPage = () => {
    if (pagination.after) {
      fetchSales('', pagination.after);
      setCurrentPage(prev => prev + 1);
    }
  };

  const formatCurrency = (value) => `$${value.toLocaleString()}`;
  const formatDate = (dateString) => new Date(dateString).toLocaleString();

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Sales Analytics Dashboard</h1>
        
        {/* Status Info */}
        {!token && (
          <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded mb-6">
            <div className="text-sm">⏳ Getting authorization...</div>
          </div>
        )}
        
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
            <strong>Error:</strong> {error}
            <div className="mt-2 text-sm">
              Please check the browser console (F12) for more details.
            </div>
          </div>
        )}
        
        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4">Filters</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Min Price</label>
              <input
                type="number"
                value={priceMin}
                onChange={(e) => setPriceMin(e.target.value)}
                placeholder="e.g., 100"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="customer@example.com"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+11111111"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Chart */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4">Total Sales Over Time</h2>
          {loading ? (
            <div className="h-80 flex items-center justify-center">
              <div className="text-gray-500">Loading chart data...</div>
            </div>
          ) : totalSales.length > 0 ? (
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={totalSales}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="day" 
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis />
                <Tooltip 
                  formatter={(value) => formatCurrency(value)}
                  labelFormatter={(label) => `Date: ${label}`}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="totalSale" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  name="Total Sales"
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-80 flex items-center justify-center text-gray-500">
              No data available for the selected date range
            </div>
          )}
        </div>

        {/* Sales Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold">Sales Transactions</h2>
          </div>
          
          {loading ? (
            <div className="p-8 text-center text-gray-500">Loading sales data...</div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        <button
                          onClick={() => handleSort('date')}
                          className="flex items-center gap-1 hover:text-gray-700"
                        >
                          Date
                          <ArrowUpDown className={`w-4 h-4 ${sortBy === 'date' ? 'text-blue-600' : ''}`} />
                        </button>
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        <button
                          onClick={() => handleSort('price')}
                          className="flex items-center gap-1 hover:text-gray-700"
                        >
                          Price
                          <ArrowUpDown className={`w-4 h-4 ${sortBy === 'price' ? 'text-blue-600' : ''}`} />
                        </button>
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Customer Email
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Phone
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {sales && sales.length > 0 ? sales.map((sale) => (
                      <tr key={sale._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatDate(sale.date)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {formatCurrency(sale.price)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {sale.customerEmail}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {sale.customerPhone}
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan="4" className="px-6 py-8 text-center text-gray-500">
                          {loading ? 'Loading sales data...' : 'No sales transactions found for selected filters'}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  Page {currentPage} | Showing {sales.length} transactions
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handlePrevPage}
                    disabled={!pagination.before || loading}
                    className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4 mr-1" />
                    Previous
                  </button>
                  <button
                    onClick={handleNextPage}
                    disabled={!pagination.after || loading}
                    className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}



// // src/App.js - Using FETCH instead of AXIOS
// import React, { useState, useEffect } from 'react';
// import { Routes, Route, useNavigate, useParams } from 'react-router-dom';
// import { FileText, Download, Mail, Plus, Edit2, Trash2, X, Loader, Home } from 'lucide-react';

// const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5005/api';

// // Helper function for fetch with error handling
// const fetchAPI = async (url, options = {}) => {
//   const response = await fetch(url, {
//     ...options,
//     headers: {
//       ...options.headers,
//     }
//   });

//   if (!response.ok) {
//     const error = await response.text();
//     throw new Error(error || `HTTP error! status: ${response.status}`);
//   }

//   return response.json();
// };

// // Dashboard Component
// const Dashboard = () => {
//   const [articles, setArticles] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [emailModal, setEmailModal] = useState(false);
//   const [currentArticleId, setCurrentArticleId] = useState(null);
//   const [emailData, setEmailData] = useState({ to: '', subject: '', format: 'html' });
//   const navigate = useNavigate();

//   const fetchArticles = async () => {
//     try {
//       setLoading(true);
//       const data = await fetchAPI(`${API_URL}/articles`);
//       setArticles(data);
//     } catch (error) {
//       console.error('Error fetching articles:', error);
//       alert('Failed to fetch articles: ' + error.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchArticles();
//   }, []);

//   const deleteArticle = async (id) => {
//     if (!window.confirm('Are you sure you want to delete this article?')) return;

//     try {
//       setLoading(true);
//       await fetchAPI(`${API_URL}/articles/${id}`, {
//         method: 'DELETE'
//       });
//       await fetchArticles();
//     } catch (error) {
//       console.error('Error deleting article:', error);
//       alert('Failed to delete article: ' + error.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const exportAsHTML = (id) => {
//     window.open(`${API_URL}/articles/${id}/export/html`, '_blank');
//   };

//   const exportAsPDF = (id) => {
//     window.open(`${API_URL}/articles/${id}/export/pdf`, '_blank');
//   };

//   const sendEmail = async () => {
//     try {
//       setLoading(true);
//       await fetchAPI(`${API_URL}/articles/${currentArticleId}/email`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json'
//         },
//         body: JSON.stringify(emailData)
//       });
//       alert('Email sent successfully!');
//       setEmailModal(false);
//       setEmailData({ to: '', subject: '', format: 'html' });
//     } catch (error) {
//       console.error('Error sending email:', error);
//       alert('Failed to send email: ' + error.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 p-8">
//       <div className="max-w-7xl mx-auto">
//         <div className="flex justify-between items-center mb-8">
//           <h1 className="text-4xl font-bold text-gray-800">Publication Dashboard</h1>
//           <button
//             onClick={() => navigate('/create')}
//             className="bg-blue-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition"
//           >
//             <Plus size={20} /> New Article
//           </button>
//         </div>

//         {loading ? (
//           <div className="flex justify-center items-center py-20">
//             <Loader className="animate-spin" size={48} />
//           </div>
//         ) : (
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//             {articles.map(article => (
//               <div key={article._id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition">
//                 {article.cover.mainImage && (
//                   <img
//                     src={article.cover.mainImage}
//                     alt="Cover"
//                     className="w-full h-56 object-cover"
//                   />
//                 )}
//                 <div className="p-5">
//                   <h3 className="font-bold text-xl mb-2 line-clamp-2">
//                     {article.cover.headline || 'Untitled'}
//                   </h3>
//                   <p className="text-gray-600 text-sm mb-3">{article.cover.date}</p>
//                   <p className="text-gray-700 text-sm mb-4">
//                     {article.interior.length} article{article.interior.length !== 1 ? 's' : ''}
//                   </p>
                  
//                   <div className="flex gap-2 mb-2">
//                     <button
//                       onClick={() => navigate(`/edit/${article._id}`)}
//                       className="flex-1 bg-blue-500 text-white px-3 py-2 rounded flex items-center justify-center gap-1 hover:bg-blue-600 transition"
//                     >
//                       <Edit2 size={16} /> Edit
//                     </button>
//                     <button
//                       onClick={() => deleteArticle(article._id)}
//                       className="bg-red-500 text-white px-3 py-2 rounded flex items-center justify-center hover:bg-red-600 transition"
//                     >
//                       <Trash2 size={16} />
//                     </button>
//                   </div>

//                   <div className="flex gap-2">
//                     <button
//                       onClick={() => exportAsHTML(article._id)}
//                       className="flex-1 bg-green-500 text-white px-3 py-2 rounded text-sm hover:bg-green-600 transition"
//                     >
//                       HTML
//                     </button>
//                     <button
//                       onClick={() => exportAsPDF(article._id)}
//                       className="flex-1 bg-purple-500 text-white px-3 py-2 rounded text-sm hover:bg-purple-600 transition"
//                     >
//                       PDF
//                     </button>
//                     <button
//                       onClick={() => {
//                         setCurrentArticleId(article._id);
//                         setEmailModal(true);
//                       }}
//                       className="flex-1 bg-orange-500 text-white px-3 py-2 rounded text-sm hover:bg-orange-600 transition"
//                     >
//                       Email
//                     </button>
//                   </div>
//                 </div>
//               </div>
//             ))}
//           </div>
//         )}

//         {!loading && articles.length === 0 && (
//           <div className="text-center py-20">
//             <FileText size={64} className="mx-auto text-gray-400 mb-4" />
//             <p className="text-gray-600 text-lg">No articles yet. Create your first publication!</p>
//           </div>
//         )}
//       </div>

//       {/* Email Modal */}
//       {emailModal && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//           <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
//             <div className="flex justify-between items-center mb-4">
//               <h3 className="text-xl font-bold">Send Article via Email</h3>
//               <button onClick={() => setEmailModal(false)}>
//                 <X size={24} />
//               </button>
//             </div>

//             <div className="space-y-4">
//               <div>
//                 <label className="block text-sm font-medium mb-1">To Email</label>
//                 <input
//                   type="email"
//                   value={emailData.to}
//                   onChange={(e) => setEmailData(prev => ({ ...prev, to: e.target.value }))}
//                   className="w-full p-2 border rounded"
//                   placeholder="recipient@example.com"
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-medium mb-1">Subject</label>
//                 <input
//                   type="text"
//                   value={emailData.subject}
//                   onChange={(e) => setEmailData(prev => ({ ...prev, subject: e.target.value }))}
//                   className="w-full p-2 border rounded"
//                   placeholder="Article Subject"
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-medium mb-1">Format</label>
//                 <select
//                   value={emailData.format}
//                   onChange={(e) => setEmailData(prev => ({ ...prev, format: e.target.value }))}
//                   className="w-full p-2 border rounded"
//                 >
//                   <option value="html">HTML (Inline)</option>
//                   <option value="pdf">PDF (Attachment)</option>
//                 </select>
//               </div>

//               <div className="flex gap-2">
//                 <button
//                   onClick={sendEmail}
//                   disabled={loading || !emailData.to}
//                   className="flex-1 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400 transition"
//                 >
//                   {loading ? 'Sending...' : 'Send Email'}
//                 </button>
//                 <button
//                   onClick={() => setEmailModal(false)}
//                   className="px-4 py-2 border rounded hover:bg-gray-100 transition"
//                 >
//                   Cancel
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// // Article Editor Component
// const ArticleEditor = () => {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const [loading, setLoading] = useState(false);
//   const [uploadingImage, setUploadingImage] = useState(false);

//   const emptyArticle = {
//     cover: {
//       logo: '',
//       logoPublicId: '',
//       mainImage: '',
//       mainImagePublicId: '',
//       date: '',
//       headline: ''
//     },
//     interior: [],
//     backMatter: {
//       sections: []
//     }
//   };

//   const [formData, setFormData] = useState(emptyArticle);

//   useEffect(() => {
//     if (id) {
//       fetchArticle();
//     }
//   }, [id]);

//   const fetchArticle = async () => {
//     try {
//       setLoading(true);
//       const data = await fetchAPI(`${API_URL}/articles/${id}`);
//       setFormData(data);
//     } catch (error) {
//       console.error('Error fetching article:', error);
//       alert('Failed to fetch article: ' + error.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const uploadImage = async (file) => {
//     const formData = new FormData();
//     formData.append('image', file);

//     try {
//       setUploadingImage(true);
//       console.log('📤 Uploading to:', `${API_URL}/upload`);
      
//       const response = await fetch(`${API_URL}/upload`, {
//         method: 'POST',
//         body: formData
//         // NO Content-Type header - let browser set it with boundary
//       });

//       console.log('📥 Response status:', response.status);

//       if (!response.ok) {
//         const errorText = await response.text();
//         throw new Error(`Upload failed: ${response.status} - ${errorText}`);
//       }

//       const data = await response.json();
//       console.log('✅ Upload successful:', data);
      
//       return {
//         url: data.url,
//         publicId: data.publicId
//       };
//     } catch (error) {
//       console.error('❌ Error uploading image:', error);
//       alert('Failed to upload image: ' + error.message);
//       return null;
//     } finally {
//       setUploadingImage(false);
//     }
//   };

//   const handleImageUpload = async (e, section, field, itemId = null) => {
//     const file = e.target.files[0];
//     if (!file) return;

//     console.log('🖼️ Selected file:', file.name, file.type, file.size);

//     const result = await uploadImage(file);
//     if (!result) return;

//     if (section === 'cover') {
//       setFormData(prev => ({
//         ...prev,
//         cover: { 
//           ...prev.cover, 
//           [field]: result.url,
//           [`${field}PublicId`]: result.publicId
//         }
//       }));
//     } else if (section === 'interior') {
//       setFormData(prev => ({
//         ...prev,
//         interior: prev.interior.map(article =>
//           article._id === itemId || article.tempId === itemId
//             ? { 
//                 ...article, 
//                 [field]: result.url,
//                 [`${field}PublicId`]: result.publicId
//               }
//             : article
//         )
//       }));
//     } else if (section === 'backMatter') {
//       setFormData(prev => ({
//         ...prev,
//         backMatter: {
//           ...prev.backMatter,
//           sections: prev.backMatter.sections.map(s =>
//             s._id === itemId || s.tempId === itemId
//               ? { 
//                   ...s, 
//                   image: result.url,
//                   imagePublicId: result.publicId
//                 }
//               : s
//           )
//         }
//       }));
//     }
//   };

//   const addInteriorArticle = () => {
//     setFormData(prev => ({
//       ...prev,
//       interior: [...prev.interior, {
//         tempId: Date.now(),
//         heroImage: '',
//         heroImagePublicId: '',
//         date: '',
//         title: '',
//         content: '',
//         interiorImage: '',
//         interiorImagePublicId: '',
//         additionalContent: ''
//       }]
//     }));
//   };

//   const updateInteriorArticle = (itemId, field, value) => {
//     setFormData(prev => ({
//       ...prev,
//       interior: prev.interior.map(article =>
//         (article._id === itemId || article.tempId === itemId)
//           ? { ...article, [field]: value }
//           : article
//       )
//     }));
//   };

//   const removeInteriorArticle = (itemId) => {
//     setFormData(prev => ({
//       ...prev,
//       interior: prev.interior.filter(article => 
//         article._id !== itemId && article.tempId !== itemId
//       )
//     }));
//   };

//   const addBackMatterSection = () => {
//     setFormData(prev => ({
//       ...prev,
//       backMatter: {
//         ...prev.backMatter,
//         sections: [...prev.backMatter.sections, {
//           tempId: Date.now(),
//           text: '',
//           image: '',
//           imagePublicId: ''
//         }]
//       }
//     }));
//   };

//   const updateBackMatterSection = (itemId, field, value) => {
//     setFormData(prev => ({
//       ...prev,
//       backMatter: {
//         ...prev.backMatter,
//         sections: prev.backMatter.sections.map(section =>
//           (section._id === itemId || section.tempId === itemId)
//             ? { ...section, [field]: value }
//             : section
//         )
//       }
//     }));
//   };

//   const removeBackMatterSection = (itemId) => {
//     setFormData(prev => ({
//       ...prev,
//       backMatter: {
//         ...prev.backMatter,
//         sections: prev.backMatter.sections.filter(section =>
//           section._id !== itemId && section.tempId !== itemId
//         )
//       }
//     }));
//   };

//   const saveArticle = async () => {
//     try {
//       setLoading(true);
      
//       const cleanedData = {
//         ...formData,
//         interior: formData.interior.map(({ tempId, ...rest }) => rest),
//         backMatter: {
//           sections: formData.backMatter.sections.map(({ tempId, ...rest }) => rest)
//         }
//       };

//       if (id) {
//         await fetchAPI(`${API_URL}/articles/${id}`, {
//           method: 'PUT',
//           headers: {
//             'Content-Type': 'application/json'
//           },
//           body: JSON.stringify(cleanedData)
//         });
//       } else {
//         await fetchAPI(`${API_URL}/articles`, {
//           method: 'POST',
//           headers: {
//             'Content-Type': 'application/json'
//           },
//           body: JSON.stringify(cleanedData)
//         });
//       }
      
//       navigate('/');
//     } catch (error) {
//       console.error('Error saving article:', error);
//       alert('Failed to save article: ' + error.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (loading && id) {
//     return (
//       <div className="min-h-screen bg-gray-50 flex items-center justify-center">
//         <Loader className="animate-spin" size={48} />
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gray-50 p-8">
//       <div className="max-w-5xl mx-auto">
//         <div className="flex justify-between items-center mb-8">
//           <h1 className="text-3xl font-bold text-gray-800">
//             {id ? 'Edit Article' : 'Create New Article'}
//           </h1>
//           <button
//             onClick={() => navigate('/')}
//             className="bg-gray-500 text-white px-6 py-3 rounded-lg hover:bg-gray-600 transition flex items-center gap-2"
//           >
//             <Home size={20} /> Back to Dashboard
//           </button>
//         </div>

//         {uploadingImage && (
//           <div className="fixed top-4 right-4 bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 z-50">
//             <Loader className="animate-spin" size={20} />
//             Uploading image...
//           </div>
//         )}

//         {/* Cover Section */}
//         <div className="bg-white rounded-lg shadow-md p-6 mb-6">
//           <h2 className="text-2xl font-bold mb-4 text-gray-800">Cover</h2>
          
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
//             <div>
//               <label className="block text-sm font-medium mb-2">Publication Logo</label>
//               <input
//                 type="file"
//                 accept="image/*"
//                 onChange={(e) => handleImageUpload(e, 'cover', 'logo')}
//                 className="w-full p-2 border rounded"
//               />
//               {formData.cover.logo && (
//                 <img src={formData.cover.logo} alt="Logo" className="mt-2 h-20 object-contain" />
//               )}
//             </div>

//             <div>
//               <label className="block text-sm font-medium mb-2">Cover Image</label>
//               <input
//                 type="file"
//                 accept="image/*"
//                 onChange={(e) => handleImageUpload(e, 'cover', 'mainImage')}
//                 className="w-full p-2 border rounded"
//               />
//               {formData.cover.mainImage && (
//                 <img src={formData.cover.mainImage} alt="Cover" className="mt-2 max-h-40 object-cover rounded" />
//               )}
//             </div>
//           </div>

//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             <div>
//               <label className="block text-sm font-medium mb-2">Date</label>
//               <input
//                 type="text"
//                 value={formData.cover.date}
//                 onChange={(e) => setFormData(prev => ({
//                   ...prev,
//                   cover: { ...prev.cover, date: e.target.value }
//                 }))}
//                 className="w-full p-2 border rounded"
//                 placeholder="January 2025"
//               />
//             </div>

//             <div>
//               <label className="block text-sm font-medium mb-2">Headline</label>
//               <input
//                 type="text"
//                 value={formData.cover.headline}
//                 onChange={(e) => setFormData(prev => ({
//                   ...prev,
//                   cover: { ...prev.cover, headline: e.target.value }
//                 }))}
//                 className="w-full p-2 border rounded"
//                 placeholder="Main Headline"
//               />
//             </div>
//           </div>
//         </div>

//         {/* Interior Articles */}
//         <div className="bg-white rounded-lg shadow-md p-6 mb-6">
//           <div className="flex justify-between items-center mb-4">
//             <h2 className="text-2xl font-bold text-gray-800">Interior Articles</h2>
//             <button
//               onClick={addInteriorArticle}
//               className="bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-blue-700 transition"
//             >
//               <Plus size={20} /> Add Article
//             </button>
//           </div>

//           {formData.interior.map((article, index) => {
//             const articleId = article._id || article.tempId;
//             return (
//               <div key={articleId} className="border-t pt-6 mt-6 first:border-0 first:mt-0 first:pt-0">
//                 <div className="flex justify-between items-center mb-4">
//                   <h3 className="text-xl font-bold text-gray-700">Article {index + 1}</h3>
//                   <button
//                     onClick={() => removeInteriorArticle(articleId)}
//                     className="text-red-600 hover:text-red-800 transition"
//                   >
//                     <Trash2 size={20} />
//                   </button>
//                 </div>

//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
//                   <div>
//                     <label className="block text-sm font-medium mb-2">Hero Image</label>
//                     <input
//                       type="file"
//                       accept="image/*"
//                       onChange={(e) => handleImageUpload(e, 'interior', 'heroImage', articleId)}
//                       className="w-full p-2 border rounded"
//                     />
//                     {article.heroImage && (
//                       <img src={article.heroImage} alt="Hero" className="mt-2 max-h-40 w-full object-cover rounded" />
//                     )}
//                   </div>

//                   <div>
//                     <label className="block text-sm font-medium mb-2">Interior Image</label>
//                     <input
//                       type="file"
//                       accept="image/*"
//                       onChange={(e) => handleImageUpload(e, 'interior', 'interiorImage', articleId)}
//                       className="w-full p-2 border rounded"
//                     />
//                     {article.interiorImage && (
//                       <img src={article.interiorImage} alt="Interior" className="mt-2 max-h-40 object-cover rounded" />
//                     )}
//                   </div>
//                 </div>

//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
//                   <div>
//                     <label className="block text-sm font-medium mb-2">Date</label>
//                     <input
//                       type="text"
//                       value={article.date}
//                       onChange={(e) => updateInteriorArticle(articleId, 'date', e.target.value)}
//                       className="w-full p-2 border rounded"
//                     />
//                   </div>

//                   <div>
//                     <label className="block text-sm font-medium mb-2">Title</label>
//                     <input
//                       type="text"
//                       value={article.title}
//                       onChange={(e) => updateInteriorArticle(articleId, 'title', e.target.value)}
//                       className="w-full p-2 border rounded"
//                     />
//                   </div>
//                 </div>

//                 <div className="mb-4">
//                   <label className="block text-sm font-medium mb-2">Content</label>
//                   <textarea
//                     value={article.content}
//                     onChange={(e) => updateInteriorArticle(articleId, 'content', e.target.value)}
//                     className="w-full p-2 border rounded h-32"
//                   />
//                 </div>

//                 <div className="mb-4">
//                   <label className="block text-sm font-medium mb-2">Additional Content</label>
//                   <textarea
//                     value={article.additionalContent}
//                     onChange={(e) => updateInteriorArticle(articleId, 'additionalContent', e.target.value)}
//                     className="w-full p-2 border rounded h-32"
//                   />
//                 </div>
//               </div>
//             );
//           })}
//         </div>

//         {/* Back Matter */}
//         <div className="bg-white rounded-lg shadow-md p-6 mb-6">
//           <div className="flex justify-between items-center mb-4">
//             <h2 className="text-2xl font-bold text-gray-800">Back Matter</h2>
//             <button
//               onClick={addBackMatterSection}
//               className="bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-blue-700 transition"
//             >
//               <Plus size={20} /> Add Section
//             </button>
//           </div>

//           {formData.backMatter.sections.map((section, index) => {
//             const sectionId = section._id || section.tempId;
//             return (
//               <div key={sectionId} className="border-t pt-4 mt-4 first:border-0 first:mt-0 first:pt-0">
//                 <div className="flex justify-between items-center mb-4">
//                   <h3 className="text-lg font-bold text-gray-700">Section {index + 1}</h3>
//                   <button
//                     onClick={() => removeBackMatterSection(sectionId)}
//                     className="text-red-600 hover:text-red-800 transition"
//                   >
//                     <Trash2 size={20} />
//                   </button>
//                 </div>

//                 <div className="mb-4">
//                   <label className="block text-sm font-medium mb-2">Text</label>
//                   <textarea
//                     value={section.text}
//                     onChange={(e) => updateBackMatterSection(sectionId, 'text', e.target.value)}
//                     className="w-full p-2 border rounded h-24"
//                   />
//                 </div>

//                 <div className="mb-4">
//                   <label className="block text-sm font-medium mb-2">Image</label>
//                   <input
//                     type="file"
//                     accept="image/*"
//                     onChange={(e) => handleImageUpload(e, 'backMatter', 'image', sectionId)}
//                     className="w-full p-2 border rounded"
//                   />
//                   {section.image && (
//                     <img src={section.image} alt="Back matter" className="mt-2 max-h-48 object-cover rounded" />
//                   )}
//                 </div>
//               </div>
//             );
//           })}
//         </div>

//         <div className="flex gap-4">
//           <button
//             onClick={saveArticle}
//             disabled={loading}
//             className="flex-1 bg-green-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-green-700 disabled:bg-gray-400 transition"
//           >
//             {loading ? 'Saving...' : (id ? 'Update Article' : 'Save Article')}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// // Main App Component with Routes
// const App = () => {
//   return (
//     <Routes>
//       <Route path="/" element={<Dashboard />} />
//       <Route path="/create" element={<ArticleEditor />} />
//       <Route path="/edit/:id" element={<ArticleEditor />} />
//     </Routes>
//   );
// };

// export default App;