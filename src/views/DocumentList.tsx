import React, { useState, useEffect } from 'react';
import { Table, Button, Card, Tag, Space, Tooltip, message, Form, Input, DatePicker, Select, Row, Col } from 'antd';
import { EyeOutlined, EditOutlined, PlusOutlined, HistoryOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import DocumentService from '../services/DocumentService';
import { DocumentResponse, DocumentStatusCode } from '../types/api';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import DocumentActionModal from '../components/DocumentActionModal';
import DocumentHistoryModal from '../components/DocumentHistoryModal';

const { RangePicker } = DatePicker;
const { Option } = Select;

const DocumentList: React.FC = () => {
    const [documents, setDocuments] = useState<DocumentResponse[]>([]);
    const [loading, setLoading] = useState(false);
    const [filteredDocuments, setFilteredDocuments] = useState<DocumentResponse[]>([]);
    const [selectedDocument, setSelectedDocument] = useState<DocumentResponse | null>(null);
    const [isActionModalOpen, setIsActionModalOpen] = useState(false);
    const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

    const navigate = useNavigate();
    const [form] = Form.useForm();

    const fetchDocuments = async () => {
        setLoading(true);
        try {
            const data = await DocumentService.getDocuments();
            setDocuments(data);
            setFilteredDocuments(data);
        } catch (error) {
            message.error("Failed to load documents");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDocuments();
    }, []);

    const handleSearch = (values: any) => {
        const { keyword, status, dateRange, serviceType } = values;
        
        let filtered = documents;

        if (keyword) {
            const lowerKeyword = keyword.toLowerCase();
            filtered = filtered.filter(doc => 
                doc.documentNumber.toLowerCase().includes(lowerKeyword) || 
                doc.description?.toLowerCase().includes(lowerKeyword)
            );
        }

        if (status) {
            filtered = filtered.filter(doc => doc.status.code === status);
        }

        if (serviceType) {
            // Assuming serviceType in filter is the ID or name. 
            // Currently using ID match if available or name match
             filtered = filtered.filter(doc => doc.serviceTypeId === serviceType);
        }

        if (dateRange) {
            const [start, end] = dateRange;
            filtered = filtered.filter(doc => {
                const docDate = dayjs(doc.documentDate);
                return docDate.isAfter(start) && docDate.isBefore(end);
            });
        }

        setFilteredDocuments(filtered);
    };

    const resetFilter = () => {
        form.resetFields();
        setFilteredDocuments(documents);
    };

    const handleActionClick = (record: DocumentResponse) => {
        setSelectedDocument(record);
        setIsActionModalOpen(true);
    };

    const handleHistoryClick = (record: DocumentResponse) => {
        setSelectedDocument(record);
        setIsHistoryModalOpen(true);
    };

    const handleActionSuccess = () => {
        setIsActionModalOpen(false);
        fetchDocuments(); // Refresh list
    };

    const columns: ColumnsType<DocumentResponse> = [
        {
            title: 'Doc Number',
            dataIndex: 'documentNumber',
            key: 'documentNumber',
            render: (text) => <b>{text}</b>,
        },
        {
            title: 'Description',
            dataIndex: 'description',
            key: 'description',
            ellipsis: true,
        },
        {
            title: 'Service Type',
            dataIndex: ['serviceType', 'name'],
            key: 'serviceType',
        },
        {
            title: 'Status',
            dataIndex: ['status', 'code'],
            key: 'status',
            render: (status: DocumentStatusCode) => {
                let color = 'default';
                if (status === DocumentStatusCode.DRAFT) color = 'blue';
                if (status === DocumentStatusCode.SUBMITTED) color = 'orange';
                if (status === DocumentStatusCode.COMPLETED) color = 'green';
                if (status === DocumentStatusCode.REJECTED) color = 'red';
                return <Tag color={color}>{status}</Tag>;
            }
        },
        {
            title: 'Date',
            dataIndex: 'documentDate',
            key: 'documentDate',
            render: (date) => dayjs(date).format('YYYY-MM-DD'),
        },
         {
            title: 'Submitted At',
            dataIndex: 'submittedAt',
            key: 'submittedAt',
            render: (date) => date ? dayjs(date).format('YYYY-MM-DD HH:mm') : '-',
        },
        {
            title: 'Actions',
            key: 'actions',
            render: (_, record) => (
                <Space size="middle">
                     <Tooltip title="View/Edit">
                        <Button 
                            icon={record.status.code === DocumentStatusCode.DRAFT ? <EditOutlined /> : <EyeOutlined />} 
                            onClick={() => navigate(`/documents/${record.systemDocumentNumber}`)} 
                        />
                    </Tooltip>
                    <Tooltip title="History">
                        <Button icon={<HistoryOutlined />} onClick={() => handleHistoryClick(record)} />
                    </Tooltip>
                    <Button type="primary" size="small" onClick={() => handleActionClick(record)}>
                        Process
                    </Button>
                </Space>
            ),
        },
    ];

    return (
        <div style={{ padding: 24 }}>
             <Card style={{ marginBottom: 24 }}>
                <Form form={form} layout="vertical" onFinish={handleSearch}>
                    <Row gutter={16}>
                        <Col span={6}>
                            <Form.Item name="keyword" label="Search">
                                <Input placeholder="Doc Number or Description" />
                            </Form.Item>
                        </Col>
                        <Col span={4}>
                            <Form.Item name="status" label="Status">
                                <Select allowClear placeholder="Select Status">
                                    {Object.values(DocumentStatusCode).map(status => (
                                        <Option key={status} value={status}>{status}</Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>
                         <Col span={6}>
                            <Form.Item name="dateRange" label="Document Date">
                                <RangePicker style={{ width: '100%' }} />
                            </Form.Item>
                        </Col>
                        <Col span={8} style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: 24 }}>
                            <Space>
                                <Button type="primary" htmlType="submit">Search</Button>
                                <Button onClick={resetFilter}>Reset</Button>
                            </Space>
                        </Col>
                    </Row>
                </Form>
            </Card>

            <Card 
                title="Document List" 
                extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/documents/create')}>New Document</Button>}
            >
                <Table 
                    columns={columns} 
                    dataSource={filteredDocuments} 
                    rowKey="systemDocumentNumber" 
                    loading={loading}
                    pagination={{ pageSize: 10 }}
                />
            </Card>

            {selectedDocument && (
                <DocumentActionModal
                    visible={isActionModalOpen}
                    onClose={() => setIsActionModalOpen(false)}
                    onSuccess={handleActionSuccess}
                    systemDocumentNumber={selectedDocument.systemDocumentNumber}
                    currentStatus={selectedDocument.status.code}
                />
            )}

            {selectedDocument && (
                <DocumentHistoryModal
                    visible={isHistoryModalOpen}
                    onCancel={() => setIsHistoryModalOpen(false)}
                    systemDocumentNumber={selectedDocument.systemDocumentNumber}
                />
            )}
        </div>
    );
};

export default DocumentList;
