import React, { useState, useEffect } from 'react';
import Modal from '../../../common/Modal';
import DocumentForm from './forms/DocumentForm';

const DocumentsList = ({ projectId }) => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentFolder, setCurrentFolder] = useState(null);
  const [folderPath, setFolderPath] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('folder');
  const [editingDocument, setEditingDocument] = useState(null);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'grid'
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchDocuments();
  }, [projectId, currentFolder]);

  const fetchDocuments = async () => {
    try {
      const url = currentFolder 
        ? `http://localhost:3000/api/documents/project/${projectId}?parentFolder=${currentFolder}`
        : `http://localhost:3000/api/documents/project/${projectId}`;
      
      const response = await fetch(url);
      const data = await response.json();
      setDocuments(data);
    } catch (error) {
      console.error('Error fetching documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateFolder = () => {
    setModalType('folder');
    setEditingDocument(null);
    setShowModal(true);
  };

  const handleUploadFile = () => {
    setModalType('file');
    setEditingDocument(null);
    setShowModal(true);
  };

  const handleSaveDocument = (document) => {
    setDocuments(prev => [...prev, document]);
    setShowModal(false);
  };

  const handleEditDocument = (document) => {
    setEditingDocument(document);
    setModalType(document.type);
    setShowModal(true);
  };

  const handleDeleteDocument = async (documentId) => {
    if (!confirm('Are you sure you want to delete this item?')) return;

    try {
      const response = await fetch(`http://localhost:3000/api/documents/${documentId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setDocuments(prev => prev.filter(doc => doc._id !== documentId));
      } else {
        alert('Failed to delete document');
      }
    } catch (error) {
      console.error('Error deleting document:', error);
      alert('Error deleting document');
    }
  };

  const handleFolderClick = (folder) => {
    setCurrentFolder(folder._id);
    setFolderPath(prev => [...prev, folder]);
  };

  const handleBackClick = () => {
    if (folderPath.length > 0) {
      const newPath = folderPath.slice(0, -1);
      setFolderPath(newPath);
      setCurrentFolder(newPath.length > 0 ? newPath[newPath.length - 1]._id : null);
    }
  };

  const handleDownloadFolder = async (folderId, folderName) => {
    try {
      const response = await fetch(`http://localhost:3000/api/documents/download/${folderId}`);
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${folderName}.zip`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        const error = await response.json();
        alert(error.message);
      }
    } catch (error) {
      console.error('Error downloading folder:', error);
      alert('Error downloading folder');
    }
  };

  const handleDownloadAll = async () => {
    try {
      const response = await fetch(`http://localhost:3000/api/documents/download-all/${projectId}`);
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'project-documents.zip';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        const error = await response.json();
        alert(error.message);
      }
    } catch (error) {
      console.error('Error downloading all documents:', error);
      alert('Error downloading documents');
    }
  };

  const handleViewFile = (file) => {
    if (file.fileType && file.fileType.startsWith('image/')) {
      // Open image in new tab
      window.open(file.fileData, '_blank');
    } else {
      // For other file types, trigger download
      const a = document.createElement('a');
      a.href = file.fileData;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (fileType) => {
    if (fileType && fileType.startsWith('image/')) {
      return '🖼️';
    } else if (fileType && fileType.includes('pdf')) {
      return '📄';
    } else if (fileType && fileType.includes('word')) {
      return '📝';
    } else if (fileType && fileType.includes('excel')) {
      return '📊';
    } else {
      return '📁';
    }
  };

  const filteredDocuments = documents.filter(doc =>
    doc.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading documents...</div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {/* Breadcrumb */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => {
                  setCurrentFolder(null);
                  setFolderPath([]);
                }}
                className="text-blue-600 hover:text-blue-800"
              >
                Documents
              </button>
              {folderPath.map((folder, index) => (
                <React.Fragment key={folder._id}>
                  <span className="text-gray-400">/</span>
                  <button
                    onClick={() => {
                      const newPath = folderPath.slice(0, index + 1);
                      setFolderPath(newPath);
                      setCurrentFolder(folder._id);
                    }}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    {folder.name}
                  </button>
                </React.Fragment>
              ))}
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {/* View Mode Toggle */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded ${viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'text-gray-400'}`}
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                </svg>
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'text-gray-400'}`}
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
        </button>
      </div>

            {/* Action Buttons */}
            <button
              onClick={handleCreateFolder}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              CREATE FOLDER
            </button>
            <button
              onClick={handleDownloadAll}
              className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              DOWNLOAD ALL
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mt-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {viewMode === 'list' ? (
          <div className="space-y-2">
            {filteredDocuments.map((doc) => (
              <div
                key={doc._id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">
                    {doc.type === 'folder' ? '📁' : getFileIcon(doc.fileType)}
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">{doc.name}</div>
                    {doc.type === 'file' && (
                      <div className="text-sm text-gray-500">
                        {formatFileSize(doc.fileSize)} • {doc.fileType}
                      </div>
                    )}
                    <div className="text-sm text-gray-500">
                      Uploaded by {doc.uploadedBy} on {new Date(doc.uploadedDate).toLocaleDateString()}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  {doc.type === 'folder' ? (
                    <>
                      <button
                        onClick={() => handleFolderClick(doc)}
                        className="p-2 text-gray-400 hover:text-blue-600"
                        title="Open folder"
                      >
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDownloadFolder(doc._id, doc.name)}
                        className="p-2 text-gray-400 hover:text-green-600"
                        title="Download folder"
                      >
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => handleViewFile(doc)}
                        className="p-2 text-gray-400 hover:text-blue-600"
                        title="View file"
                      >
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                          <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => handleEditDocument(doc)}
                    className="p-2 text-gray-400 hover:text-yellow-600"
                    title="Edit"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => handleDeleteDocument(doc._id)}
                    className="p-2 text-gray-400 hover:text-red-600"
                    title="Delete"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredDocuments.map((doc) => (
              <div
                key={doc._id}
                className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
                onClick={() => doc.type === 'folder' && handleFolderClick(doc)}
              >
                <div className="text-center">
                  <div className="text-4xl mb-2">
                    {doc.type === 'folder' ? '📁' : getFileIcon(doc.fileType)}
                  </div>
                  <div className="font-medium text-gray-900 text-sm truncate">{doc.name}</div>
                  {doc.type === 'file' && (
                    <div className="text-xs text-gray-500 mt-1">
                      {formatFileSize(doc.fileSize)}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {filteredDocuments.length === 0 && (
          <div className="text-center py-8">
            <div className="text-gray-400 text-lg">No documents found</div>
            <div className="text-gray-400 text-sm mt-2">
              {searchTerm ? 'Try adjusting your search terms' : 'Start by creating a folder or uploading files'}
            </div>
          </div>
        )}
      </div>

      {/* Floating Upload Button */}
      <button
        onClick={handleUploadFile}
        className="fixed bottom-6 right-6 w-14 h-14 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center justify-center"
        title="Upload file"
      >
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
      </button>

      {/* Modal */}
      <Modal
        open={showModal}
        title={modalType === 'folder' ? 'Create Folder' : 'Upload File'}
        onClose={() => setShowModal(false)}
      >
        <DocumentForm
          onSave={handleSaveDocument}
          onClose={() => setShowModal(false)}
          type={modalType}
          parentFolder={currentFolder}
        />
      </Modal>
      </div>
  );
};

export default DocumentsList;
