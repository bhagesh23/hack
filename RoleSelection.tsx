import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GraduationCap, Users, Shield } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

export default function RoleSelection() {
  const { theme, setTheme } = useTheme();

  const roles = [
    {
      title: 'Student',
      description: 'Book facilities for academic and extracurricular activities',
      icon: GraduationCap,
      path: '/login/student',
      color: 'from-blue-500 to-blue-600',
    },
    {
      title: 'HOD',
      description: 'Manage departmental bookings and approve student requests',
      icon: Users,
      path: '/login/hod',
      color: 'from-emerald-500 to-emerald-600',
    },
    {
      title: 'Admin',
      description: 'System administration and complete facility management',
      icon: Shield,
      path: '/login/admin',
      color: 'from-amber-500 to-amber-600',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 dark:from-slate-900 dark:via-blue-950 dark:to-slate-900">
      <div className="absolute top-6 right-6">
        <select
          value={theme}
          onChange={(e) => setTheme(e.target.value as any)}
          className="px-4 py-2 rounded-lg bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border border-slate-200 dark:border-slate-700 text-sm font-medium"
        >
          <option value="light">Light</option>
          <option value="dark">Dark</option>
          <option value="impact-pride">Impact Pride</option>
        </select>
      </div>

      <div className="container mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-emerald-600 dark:from-blue-400 dark:to-emerald-400 bg-clip-text text-transparent">
            Project Neo-Campus
          </h1>
          <p className="text-xl text-slate-600 dark:text-slate-300">
            The Intelligent & Immersive Facility Booking Platform
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            Impact Group of Institutions
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {roles.map((role, index) => (
            <motion.div
              key={role.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Link to={role.path}>
                <div className="group relative h-full bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-slate-200 dark:border-slate-700 overflow-hidden">
                  <div className={`absolute inset-0 bg-gradient-to-br ${role.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />

                  <div className="relative">
                    <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${role.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                      <role.icon className="w-8 h-8 text-white" />
                    </div>

                    <h3 className="text-2xl font-bold mb-3 text-slate-800 dark:text-white">
                      {role.title}
                    </h3>
                    <p className="text-slate-600 dark:text-slate-300">
                      {role.description}
                    </p>

                    <div className="mt-6 text-sm font-medium text-blue-600 dark:text-blue-400 group-hover:translate-x-2 transition-transform duration-300 inline-block">
                      Continue →
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
