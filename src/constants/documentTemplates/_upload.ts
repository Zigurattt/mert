// Upload-mode (sisteme yüklenecek) belge şablonu yardımcısı
import type { DocumentTemplate, UploadHints, DocumentCategory } from './types';

interface UploadTpl {
  id: string;
  title: string;
  specialization: string;
  subSpecialization?: string;
  description: string;
  source: UploadHints['source'];
  fileTypes?: string[];
  whereToGet?: string;
  category?: DocumentCategory;
  legalBasis?: string[];
  order?: number;
  tags?: string[];
}

export function buildUploadTemplate(u: UploadTpl): DocumentTemplate {
  return {
    id: u.id,
    title: u.title,
    category: u.category || 'dilekce',
    specialization: u.specialization,
    subSpecialization: u.subSpecialization,
    description: u.description,
    legalBasis: u.legalBasis || [],
    requiredFields: [],
    sections: [],
    attachments: [],
    externalDocuments: [],
    aiPromptHint: '',
    productionMode: 'upload',
    uploadHints: {
      source: u.source,
      fileTypes: u.fileTypes || ['pdf', 'jpg', 'png'],
      description: u.description,
      whereToGet: u.whereToGet,
    },
    order: u.order,
    tags: u.tags,
  };
}
