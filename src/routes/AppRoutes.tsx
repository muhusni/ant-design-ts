import { Routes, Route } from "react-router-dom";
import HomePage from "../views/HomePage";
import LoginPage from "../views/LoginPage";
import PrivateRoute from "../components/PrivateRoute";
import ToDoList from "../views/ToDoList";
import Layout from "../Layout/layout"
import DocumentList from "../views/DocumentList";
import DocumentForm from "../views/DocumentForm";

const AppRoutes = () => {
    return (
        <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<PrivateRoute />}>
                <Route element={<Layout />}>
                    <Route index element={<HomePage />} />
                    <Route path="/to-do-list" element={<ToDoList />} />
                    <Route path="/documents" element={<DocumentList />} />
                    <Route path="/documents/create" element={<DocumentForm />} />
                    <Route path="/documents/:id" element={<DocumentForm />} />
                </Route>
            </Route>
        </Routes>
    );
};

export default AppRoutes;