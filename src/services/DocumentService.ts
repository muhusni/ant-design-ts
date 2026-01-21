import API from "../config/axiosConfig";
import { DocumentResponse, DocumentRequest, DocumentAction, DocumentActionRequest, DocumentWorkflow } from "../types/api";

const getDocuments = async () => {
    const response = await API.get<DocumentResponse[]>("/documents");
    return response.data;
};

const getDocument = async (systemDocumentNumber: string) => {
    const response = await API.get<DocumentResponse>(`/documents/${systemDocumentNumber}`);
    return response.data;
};

const createDocument = async (data: DocumentRequest, files: File[]) => {
    const formData = new FormData();
    formData.append("document", new Blob([JSON.stringify(data)], { type: "application/json" }));
    
    files.forEach((file) => {
        const blob = new Blob([file], { type: "application/octet-stream" });
        formData.append("files", blob);
    });

    // Let the browser set the Content-Type header with the boundary
    const response = await API.post<DocumentResponse>("/documents", formData);
    return response.data;
};

const updateDocument = async (systemDocumentNumber: string, data: DocumentRequest, files: File[]) => {
    const formData = new FormData();
    formData.append("document", new Blob([JSON.stringify(data)], { type: "application/json" }));
    
    files.forEach((file) => {
        const blob = new Blob([file], { type: "application/octet-stream" });
        formData.append("files", blob);
    });

    const response = await API.put<DocumentResponse>(`/documents/${systemDocumentNumber}`, formData);
    return response.data;
};

const getAvailableActions = async (systemDocumentNumber: string) => {
    const response = await API.get<DocumentAction[]>(`/documents/${systemDocumentNumber}/available-actions`);
    return response.data;
};

const getDocumentWorkflows = async (systemDocumentNumber: string) => {
    const response = await API.get<DocumentWorkflow[]>(`/documents/${systemDocumentNumber}/workflows`);
    return response.data;
};

const applyAction = async (systemDocumentNumber: string, actionRequest: DocumentActionRequest) => {
    const response = await API.post<DocumentResponse>(`/documents/${systemDocumentNumber}/actions`, actionRequest);
    return response.data;
};

const DocumentService = {
    getDocuments,
    getDocument,
    createDocument,
    updateDocument,
    getAvailableActions,
    applyAction,
    getDocumentWorkflows,
};

export default DocumentService;
