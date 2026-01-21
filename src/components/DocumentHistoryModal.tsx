import React, { useEffect, useState } from 'react';
import { Modal, Timeline, Spin, Card, Tag, Typography, Radio, Table, Space } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { DocumentWorkflow } from '../types/api';
import DocumentService from '../services/DocumentService';
import dayjs from 'dayjs';

const { Text } = Typography;

interface DocumentHistoryModalProps {
    visible: boolean;
    onCancel: () => void;
    systemDocumentNumber: string | null;
}

const DocumentHistoryModal: React.FC<DocumentHistoryModalProps> = ({ visible, onCancel, systemDocumentNumber }) => {
    const [workflows, setWorkflows] = useState<DocumentWorkflow[]>([]);
    const [loading, setLoading] = useState(false);
    const [viewMode, setViewMode] = useState<'timeline' | 'table'>('timeline');

    useEffect(() => {
        if (visible && systemDocumentNumber) {
            fetchWorkflows();
        }
    }, [visible, systemDocumentNumber]);

    const fetchWorkflows = async () => {
        if (!systemDocumentNumber) return;
        setLoading(true);
        try {
            const data = await DocumentService.getDocumentWorkflows(systemDocumentNumber);
            setWorkflows(data);
        } catch (error) {
            console.error("Failed to fetch workflows", error);
        } finally {
            setLoading(false);
        }
    };

    const columns: ColumnsType<DocumentWorkflow> = [
        {
            title: 'Status',
            dataIndex: 'statusName',
            key: 'statusName',
            render: (text, record) => (
                <Space direction="vertical" size={0}>
                    <Text strong>{text}</Text>
                    {!record.endedAt && <Tag color="processing">Current</Tag>}
                </Space>
            ),
        },

        {
            title: 'Waktu Status',
            dataIndex: 'startedAt',
            key: 'startedAt',
            render: (date) => dayjs(date).format('YYYY-MM-DD HH:mm'),
        },
        {
            title: 'Action',
            dataIndex: 'action',
            key: 'action',
            render: (text) => text ? <Tag color="geekblue">{text}</Tag> : '-',
        },
        {
            title: 'Waktu Aksi',
            dataIndex: 'endedAt',
            key: 'endedAt',
            render: (date) => date ? dayjs(date).format('YYYY-MM-DD HH:mm') : '-',
        },
        {
            title: 'User',
            dataIndex: 'userName',
            key: 'userName',
            render: (text) => text || '-',
        },
        {
            title: 'Note',
            dataIndex: 'note',
            key: 'note',
            render: (text) => text ? <Text italic>{text}</Text> : '-',
        },
    ];

    return (
        <Modal
            title={`Document History - ${systemDocumentNumber}`}
            open={visible}
            onCancel={onCancel}
            footer={null}
            width={800}
        >
            <Spin spinning={loading}>
                <div style={{ marginBottom: 16, textAlign: 'right' }}>
                    <Radio.Group value={viewMode} onChange={(e) => setViewMode(e.target.value)} buttonStyle="solid">
                        <Radio.Button value="timeline">Timeline</Radio.Button>
                        <Radio.Button value="table">Table</Radio.Button>
                    </Radio.Group>
                </div>

                {viewMode === 'timeline' ? (
                    <div style={{ marginTop: 20 }}>
                        <Timeline mode="left">
                            {workflows.map((wf) => (
                                <Timeline.Item
                                    key={wf.id}
                                    color={wf.endedAt ? "green" : "blue"}
                                    label={dayjs(wf.startedAt).format('YYYY-MM-DD HH:mm')}
                                >
                                    <Card size="small" bordered={true} style={{ marginBottom: 10 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                            <Text strong>{wf.statusName}</Text>
                                            {!wf.endedAt && <Tag color="processing">Current</Tag>}
                                        </div>

                                        {wf.action && (
                                            <div style={{ marginBottom: 4 }}>
                                                <Text type="secondary">Action: </Text>
                                                <Tag color="geekblue">{wf.action}</Tag>
                                            </div>
                                        )}

                                        {wf.userName && (
                                            <div style={{ marginBottom: 4 }}>
                                                <Text type="secondary">By: </Text>
                                                <Text>{wf.userName}</Text>
                                            </div>
                                        )}

                                        {wf.note && (
                                            <div style={{ marginTop: 8, padding: 8, background: '#f5f5f5', borderRadius: 4 }}>
                                                <Text italic>{wf.note}</Text>
                                            </div>
                                        )}

                                        {wf.endedAt && (
                                            <div style={{ marginTop: 8, fontSize: '12px', color: '#8c8c8c' }}>
                                                Completed: {dayjs(wf.endedAt).format('YYYY-MM-DD HH:mm')}
                                            </div>
                                        )}
                                    </Card>
                                </Timeline.Item>
                            ))}
                        </Timeline>
                    </div>
                ) : (
                    <Table
                        dataSource={workflows}
                        columns={columns}
                        rowKey="id"
                        pagination={false}
                        size="small"
                    />
                )}
            </Spin>
        </Modal>
    );
};

export default DocumentHistoryModal;
