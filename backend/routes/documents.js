const express = require('express');
const router = express.Router();
const Document = require('../models/Document');
const JSZip = require('jszip');
const path = require('path');

// Get all documents for a project (with optional folder filtering)
router.get('/project/:projectId', async (req, res) => {
  try {
    const { projectId } = req.params;
    const { parentFolder = null } = req.query;

    const query = { projectId, isActive: true };
    if (parentFolder) {
      query.parentFolder = parentFolder;
    } else {
      query.parentFolder = null; // Root level items
    }

    const documents = await Document.find(query).sort({ type: 1, name: 1 });
    res.json(documents);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create a new folder
router.post('/folder', async (req, res) => {
  try {
    const { projectId, name, parentFolder = null, uploadedBy } = req.body;

    // Check if folder with same name exists in same parent
    const existingFolder = await Document.findOne({
      projectId,
      name,
      type: 'folder',
      parentFolder,
      isActive: true
    });

    if (existingFolder) {
      return res.status(400).json({ message: 'Folder with this name already exists' });
    }

    // Build path
    let folderPath = '/';
    if (parentFolder) {
      const parent = await Document.findById(parentFolder);
      if (parent) {
        folderPath = parent.path + parent.name + '/';
      }
    }

    const folder = new Document({
      projectId,
      name,
      type: 'folder',
      parentFolder,
      path: folderPath,
      uploadedBy
    });

    const savedFolder = await folder.save();
    res.status(201).json(savedFolder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Upload a file
router.post('/file', async (req, res) => {
  try {
    const { projectId, name, fileType, fileSize, fileData, parentFolder = null, uploadedBy } = req.body;

    // Check if file with same name exists in same parent
    const existingFile = await Document.findOne({
      projectId,
      name,
      type: 'file',
      parentFolder,
      isActive: true
    });

    if (existingFile) {
      return res.status(400).json({ message: 'File with this name already exists' });
    }

    // Build path
    let filePath = '/';
    if (parentFolder) {
      const parent = await Document.findById(parentFolder);
      if (parent) {
        filePath = parent.path + parent.name + '/';
      }
    }

    const file = new Document({
      projectId,
      name,
      type: 'file',
      fileType,
      fileSize,
      fileData,
      parentFolder,
      path: filePath,
      uploadedBy
    });

    console.log(`Saving file: ${name}, Type: ${fileType}, Size: ${fileSize}, Has Data: ${!!fileData}`);
    
    const savedFile = await file.save();
    res.status(201).json(savedFile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update document (rename)
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    const document = await Document.findById(id);
    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }

    // Check if name already exists in same parent
    const existingDoc = await Document.findOne({
      projectId: document.projectId,
      name,
      type: document.type,
      parentFolder: document.parentFolder,
      _id: { $ne: id },
      isActive: true
    });

    if (existingDoc) {
      return res.status(400).json({ message: 'Document with this name already exists' });
    }

    document.name = name;
    const updatedDocument = await document.save();
    res.json(updatedDocument);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete document (soft delete)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const document = await Document.findById(id);
    
    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }

    // If it's a folder, also soft delete all children
    if (document.type === 'folder') {
      await Document.updateMany(
        { path: { $regex: `^${document.path}${document.name}/` } },
        { isActive: false }
      );
    }

    document.isActive = false;
    await document.save();
    
    res.json({ message: 'Document deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Download folder as ZIP
router.get('/download/:folderId', async (req, res) => {
  try {
    const { folderId } = req.params;
    const folder = await Document.findById(folderId);
    
    if (!folder || folder.type !== 'folder') {
      return res.status(404).json({ message: 'Folder not found' });
    }

    // Get all files in this folder and subfolders
    const folderPath = folder.path + folder.name + '/';
    const files = await Document.find({
      projectId: folder.projectId,
      type: 'file',
      path: { $regex: `^${folderPath}` },
      isActive: true
    });

    if (files.length === 0) {
      return res.status(400).json({ message: 'No files found in this folder' });
    }

    const zip = new JSZip();

    // Add files to ZIP
    files.forEach(file => {
      const relativePath = file.path.replace(folderPath, '') + file.name;
      // Check if file has data and extract base64
      if (file.fileData && file.fileData.includes(',')) {
        const base64Data = file.fileData.split(',')[1];
        if (base64Data) {
          zip.file(relativePath, base64Data, { base64: true });
        }
      }
    });

    const zipBuffer = await zip.generateAsync({ type: 'nodebuffer' });

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${folder.name}.zip"`);
    res.send(zipBuffer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Download all project documents as ZIP
router.get('/download-all/:projectId', async (req, res) => {
  try {
    const { projectId } = req.params;
    
    const files = await Document.find({
      projectId,
      type: 'file',
      isActive: true
    });

    console.log(`Found ${files.length} files for project ${projectId}`);
    files.forEach(file => {
      console.log(`File: ${file.name}, Type: ${file.fileType}, Has Data: ${!!file.fileData}`);
    });

    if (files.length === 0) {
      return res.status(400).json({ message: 'No files found in this project' });
    }

    const zip = new JSZip();

    // Add files to ZIP
    let addedFiles = 0;
    files.forEach(file => {
      const relativePath = file.path + file.name;
      // Check if file has data and extract base64
      if (file.fileData && file.fileData.includes(',')) {
        const base64Data = file.fileData.split(',')[1];
        if (base64Data) {
          zip.file(relativePath, base64Data, { base64: true });
          addedFiles++;
          console.log(`Added file to ZIP: ${relativePath}`);
        }
      } else {
        console.log(`Skipping file (no data): ${file.name}`);
      }
    });
    
    console.log(`Added ${addedFiles} files to ZIP out of ${files.length} total files`);

    const zipBuffer = await zip.generateAsync({ type: 'nodebuffer' });

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="project-documents.zip"`);
    res.send(zipBuffer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
