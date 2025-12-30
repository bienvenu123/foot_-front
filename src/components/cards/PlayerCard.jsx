import React from 'react';
import { motion } from 'framer-motion';
import { 
  StarIcon, 
  TrophyIcon,
  FlagIcon,
  UserCircleIcon
} from '@heroicons/react/24/outline';

const PlayerCard = ({ player, compact = false, actions = [] }) => {
  const positionColors = {
    'Gardien': 'bg-blue-100 text-blue-800',
    'Défenseur': 'bg-green-100 text-green-800',
    'Milieu': 'bg-yellow-100 text-yellow-800',
    'Attaquant': 'bg-red-100 text-red-800',
    'Défenseur central': 'bg-green-100 text-green-800',
    'Arrière droit': 'bg-green-100 text-green-800',
    'Arrière gauche': 'bg-green-100 text-green-800',
    'Milieu défensif': 'bg-yellow-100 text-yellow-800',
    'Milieu offensif': 'bg-yellow-100 text-yellow-800',
    'Ailier': 'bg-red-100 text-red-800',
    'Avant-centre': 'bg-red-100 text-red-800',
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-300"
    >
      {/* Player Header */}
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center">
            <div className="h-16 w-16 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-bold text-xl mr-4">
              {player.name?.split(' ').map(n => n[0]).join('') || '??'}
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-lg">{player.name}</h3>
              <div className="flex items-center mt-1">
                <span className={`badge ${positionColors[player.position] || 'bg-gray-100 text-gray-800'} mr-2`}>
                  {player.position}
                </span>
                <span className="text-sm text-gray-600">{player.team}</span>
              </div>
            </div>
          </div>
          
          {player.stats?.rating && (
            <div className="flex items-center bg-gray-50 px-3 py-1 rounded-full">
              <StarIcon className="h-4 w-4 text-yellow-500 mr-1" />
              <span className="font-semibold">{player.stats.rating}</span>
            </div>
          )}
        </div>

        {/* Stats */}
        {!compact && player.stats && (
          <div className="grid grid-cols-3 gap-4 mt-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{player.stats.goals || 0}</div>
              <div className="text-xs text-gray-600">Buts</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{player.stats.assists || 0}</div>
              <div className="text-xs text-gray-600">Assists</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{player.stats.matches || 0}</div>
              <div className="text-xs text-gray-600">Matchs</div>
            </div>
          </div>
        )}

        {/* Compact view */}
        {compact && (
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center text-sm text-gray-600">
              <TrophyIcon className="h-4 w-4 mr-1" />
              <span>{player.stats?.goals || 0} buts</span>
            </div>
            <div className="flex items-center text-sm text-gray-600">
              <FlagIcon className="h-4 w-4 mr-1" />
              <span>{player.stats?.assists || 0} assists</span>
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      {actions.length > 0 && (
        <div className="border-t border-gray-200 px-6 py-3 bg-gray-50 flex justify-end space-x-2">
          {actions.map((action, index) => (
            <motion.button
              key={index}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={action.onClick}
              className={`p-2 rounded-lg hover:bg-white transition-colors duration-200 ${action.className || 'text-gray-600 hover:text-gray-900'}`}
              title={action.label}
            >
              <action.icon className="h-5 w-5" />
            </motion.button>
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default PlayerCard;