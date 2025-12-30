import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Filter,
  Download,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import DataTable from '../Common/DataTable';
import FormModal from '../Common/FormModal';
import LoadingSpinner from '../Common/LoadingSpinner';

const GenericCRUD = ({ 
  title, 
  endpoint, 
  columns, 
  formFields,
  service 
}) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchData();
  }, [currentPage, searchTerm]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await service.getAll({
        page: currentPage,
        search: searchTerm,
        limit: 10
      });
      setData(response.data);
      setTotalPages(response.totalPages || 1);
    } catch (error) {
      console.error(`Error fetching ${title}:`, error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (formData) => {
    try {
      await service.create(formData);
      fetchData();
      setShowModal(false);
    } catch (error) {
      console.error(`Error creating ${title}:`, error);
    }
  };

  const handleUpdate = async (id, formData) => {
    try {
      await service.update(id, formData);
      fetchData();
      setShowModal(false);
      setSelectedItem(null);
    } catch (error) {
      console.error(`Error updating ${title}:`, error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await service.delete(id);
        fetchData();
      } catch (error) {
        console.error(`Error deleting ${title}:`, error);
      }
    }
  };

  const handleEdit = (item) => {
    setSelectedItem(item);
    setShowModal(true);
  };

  const actions = [
    {
      label: 'Edit',
      icon: Edit,
      onClick: handleEdit,
      className: 'text-blue-600 hover:text-blue-800'
    },
    {
      label: 'Delete',
      icon: Trash2,
      onClick: (item) => handleDelete(item.id),
      className: 'text-red-600 hover:text-red-800'
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-6"
    >
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">{title} Management</h2>
        <div className="flex gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder={`Search ${title.toLowerCase()}...`}
              className="pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="btn btn-primary flex items-center gap-2"
          >
            <Plus size={20} />
            Add New
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <>
          <DataTable
            data={data}
            columns={columns}
            actions={actions}
            onRowClick={(item) => console.log('Row clicked:', item)}
          />

          {/* Pagination */}
          <div className="flex justify-between items-center mt-6">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="btn btn-outline flex items-center gap-2"
            >
              <ChevronLeft size={20} />
              Previous
            </button>
            <span className="text-gray-600">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="btn btn-outline flex items-center gap-2"
            >
              Next
              <ChevronRight size={20} />
            </button>
          </div>
        </>
      )}

      {/* Modal for Create/Edit */}
      <AnimatePresence>
        {showModal && (
          <FormModal
            title={selectedItem ? `Edit ${title}` : `Create New ${title}`}
            fields={formFields}
            initialData={selectedItem || {}}
            onSubmit={selectedItem ? 
              (data) => handleUpdate(selectedItem.id, data) : 
              handleCreate
            }
            onClose={() => {
              setShowModal(false);
              setSelectedItem(null);
            }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default GenericCRUD;