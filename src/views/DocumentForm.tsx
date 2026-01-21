import React, { useEffect, useState } from 'react';
import { Form, Input, Button, DatePicker, Select, Card, Upload, message, Space, Spin } from 'antd';
import { UploadOutlined, ArrowLeftOutlined, SaveOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import DocumentService from '../services/DocumentService';
import { DocumentAction, DocumentStatusCode } from '../types/api';
import dayjs from 'dayjs';

const { TextArea } = Input;
const { Option } = Select;

const DocumentForm: React.FC = () => {
    const { id } = useParams<{ id: string }>(); // systemDocumentNumber
    const navigate = useNavigate();
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [fileList, setFileList] = useState<any[]>([]);
    const [isEditMode, setIsEditMode] = useState(false);

    // Mock Service Types (Ideally fetched from backend)
    const serviceTypes = [
        { id: 1, name: 'Izin Reekspor' },
    ];

    useEffect(() => {
        if (id) {
            setIsEditMode(true);
            fetchDocument(id);
        }
    }, [id]);

    const fetchDocument = async (systemDocumentNumber: string) => {
        setLoading(true);
        try {
            const data = await DocumentService.getDocument(systemDocumentNumber);
            
            form.setFieldsValue({
                documentNumber: data.documentNumber,
                documentDate: dayjs(data.documentDate),
                serviceTypeId: data.serviceTypeId,
                description: data.description,
            });

            // If backend provides file URLs, you might want to populate fileList here
            // setFileList(...)
            
            // Disable editing if not in Draft or specific statuses if needed
            if (data.status.code !== DocumentStatusCode.DRAFT && data.status.code !== DocumentStatusCode.RETURNED) {
                 message.info("This document is read-only");
            }

        } catch (error) {
            message.error("Failed to fetch document details");
            navigate('/documents');
        } finally {
            setLoading(false);
        }
    };

    const onFinish = async (values: any) => {
        if (fileList.length === 0) {
            message.error("Please attach at least one file.");
            return;
        }

        setSubmitting(true);
        try {
            const documentData = {
                documentNumber: values.documentNumber,
                documentDate: values.documentDate.format('YYYY-MM-DD'),
                serviceTypeId: values.serviceTypeId,
                description: values.description,
                action: DocumentAction.DRAFT, // Default to Draft on save
            };

            const files = fileList.map(f => f.originFileObj);

            if (isEditMode && id) {
                await DocumentService.updateDocument(id, documentData, files);
                message.success("Document updated successfully");
            } else {
                await DocumentService.createDocument(documentData, files);
                message.success("Document created successfully");
            }
            navigate('/documents');
        } catch (error) {
            console.error(error);
            message.error("Failed to save document");
        } finally {
            setSubmitting(false);
        }
    };

    const uploadProps = {
        onRemove: (file: any) => {
            const index = fileList.indexOf(file);
            const newFileList = fileList.slice();
            newFileList.splice(index, 1);
            setFileList(newFileList);
        },
        beforeUpload: (file: any) => {
            const isPdf = file.type === 'application/pdf';
            if (!isPdf) {
                message.error(`${file.name} is not a PDF file`);
                return Upload.LIST_IGNORE;
            }
            const isLt5M = file.size / 1024 / 1024 < 5;
            if (!isLt5M) {
                message.error(`Image must smaller than 5MB!`);
                return Upload.LIST_IGNORE;
            }
            setFileList([...fileList, file]);
            return false; // Prevent automatic upload
        },
        fileList,
        accept: ".pdf"
    };

    if (loading) {
        return <div style={{ textAlign: 'center', padding: 50 }}><Spin size="large" /></div>;
    }

    return (
        <div style={{ padding: 24, maxWidth: 800, margin: '0 auto' }}>
            <Button 
                icon={<ArrowLeftOutlined />} 
                onClick={() => navigate('/documents')} 
                style={{ marginBottom: 16 }}
            >
                Back to List
            </Button>
            
            <Card title={isEditMode ? "Edit Document" : "Create New Document"}>
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={onFinish}
                    initialValues={{ documentDate: dayjs() }}
                >
                    <Form.Item
                        name="documentNumber"
                        label="Document Number"
                        rules={[{ required: true, message: 'Please enter document number' }]}
                    >
                        <Input placeholder="e.g. DOC-2023-001" />
                    </Form.Item>

                    <Form.Item
                        name="documentDate"
                        label="Document Date"
                        rules={[{ required: true, message: 'Please select date' }]}
                    >
                        <DatePicker style={{ width: '100%' }} />
                    </Form.Item>

                    <Form.Item
                        name="serviceTypeId"
                        label="Service Type"
                        rules={[{ required: true, message: 'Please select service type' }]}
                    >
                        <Select placeholder="Select a service type">
                            {serviceTypes.map(type => (
                                <Option key={type.id} value={type.id}>{type.name}</Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="description"
                        label="Description"
                    >
                        <TextArea rows={4} placeholder="Enter document details..." />
                    </Form.Item>

                    <Form.Item label="Attachments">
                        <Upload {...uploadProps}>
                            <Button icon={<UploadOutlined />}>Select Files</Button>
                        </Upload>
                    </Form.Item>

                    <Form.Item>
                        <Space>
                            <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={submitting}>
                                {isEditMode ? "Update" : "Save"}
                            </Button>
                            <Button onClick={() => navigate('/documents')}>
                                Cancel
                            </Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Card>
        </div>
    );
};

export default DocumentForm;
