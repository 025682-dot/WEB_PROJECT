import { HashRouter, Route, Routes } from 'react-router-dom';
import { useTheme } from './hooks/useTheme';
import { useCourses } from './hooks/useCourses';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { CourseDetailsPage } from './pages/CourseDetailsPage';
import { ContactPage } from './pages/ContactPage';
import { NotFoundPage } from './pages/NotFoundPage';

export function App() {
  const { theme, toggleTheme } = useTheme();
  const {
    courses,
    loading,
    error,
    reload,
    toggleTask,
    addTask,
    addCourse,
    resetProgress
  } = useCourses();

  return (
    <HashRouter>
      <Routes>
        <Route
          path="/"
          element={<HomePage theme={theme} onToggleTheme={toggleTheme} />}
        />
        <Route
          path="/catalog"
          element={
            <CatalogPage
              theme={theme}
              onToggleTheme={toggleTheme}
              courses={courses}
              loading={loading}
              error={error}
              onReload={reload}
              onToggleTask={toggleTask}
              onAddTask={addTask}
              onAddCourse={addCourse}
              onResetProgress={resetProgress}
            />
          }
        />
        <Route
          path="/courses/:id"
          element={
            <CourseDetailsPage
              theme={theme}
              onToggleTheme={toggleTheme}
              courses={courses}
              loading={loading}
              error={error}
              onToggleTask={toggleTask}
              onAddTask={addTask}
            />
          }
        />
        <Route
          path="/contact"
          element={<ContactPage theme={theme} onToggleTheme={toggleTheme} />}
        />
        <Route
          path="*"
          element={<NotFoundPage theme={theme} onToggleTheme={toggleTheme} />}
        />
      </Routes>
    </HashRouter>
  );
}
