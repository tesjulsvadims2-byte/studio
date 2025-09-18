
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Upload } from 'lucide-react';

interface AIInputPanelProps {
  onImageUpload: (image: File) => void;
  onTextSubmit: (text: string) => void;
  isLoading: boolean;
}

const AIInputPanel: React.FC<AIInputPanelProps> = ({
  onImageUpload,
  onTextSubmit,
  isLoading
}) => {
  const [inputText, setInputText] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      onImageUpload(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      onImageUpload(files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim()) {
      onTextSubmit(inputText);
      setInputText('');
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md border border-dashed border-blue-300">
      <h3 className="text-lg font-semibold mb-4 text-center">Create with AI</h3>
      
      <div className="mb-6">
        <div
          className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
            isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => document.getElementById('file-upload')?.click()}
        >
          <input
            id="file-upload"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <div className="text-gray-500">
            <Upload className="mx-auto h-10 w-10 mb-2" />
            <p>Drag & drop an image, or click to browse</p>
            <p className="text-sm">JPG, PNG, WEBP</p>
          </div>
        </div>
      </div>
      
      <div>
        <form onSubmit={handleSubmit}>
          <Textarea
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            placeholder="e.g., 'A large window with two sliding sashes and brown frame'"
            className="w-full p-3 border rounded-lg resize-none"
            rows={3}
            disabled={isLoading}
          />
          <Button
            type="submit"
            disabled={isLoading || !inputText.trim()}
            className="mt-2 w-full"
          >
            {isLoading ? 'Processing...' : 'Generate from Description'}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default AIInputPanel;
