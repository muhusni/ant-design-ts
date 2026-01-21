import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Input, Select, message, Spin } from 'antd';
import DocumentService from '../services/DocumentService';
import { DocumentAction, DocumentStatusCode } from '../types/api';

interface DocumentActionModalProps {
    visible: boolean;
    onClose: () => void;
    onSuccess: () => void;
    systemDocumentNumber: string;
    currentStatus: DocumentStatusCode;
}

const { Option } = Select;
const { TextArea } = Input;

const DocumentActionModal: React.FC<DocumentActionModalProps> = ({ 
    visible, 
    onClose, 
    onSuccess, 
    systemDocumentNumber 
}) => {
    const [availableActions, setAvailableActions] = useState<DocumentAction[]>([]);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [form] = Form.useForm();

    useEffect(() => {
        if (visible && systemDocumentNumber) {
            fetchAvailableActions();
        }
    }, [visible, systemDocumentNumber]);

    const fetchAvailableActions = async () => {
        setLoading(true);
        try {
            const actions = await DocumentService.getAvailableActions(systemDocumentNumber);
            setAvailableActions(actions);
        } catch (error) {
            console.error("Failed to fetch actions", error);
            message.error("Could not load available actions");
        } finally {
            setLoading(false);
        }
    };

    const handleFinish = async (values: any) => {
        setSubmitting(true);
        try {
            await DocumentService.applyAction(systemDocumentNumber, {
                action: values.action,
                note: values.note,
            });
            message.success("Action applied successfully");
            form.resetFields();
            onSuccess();
        } catch (error) {
            console.error("Failed to apply action", error);
            message.error("Failed to apply action");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Modal
            title="Process Document"
            open={visible}
            onCancel={onClose}
            footer={null}
        >
            {loading ? (
                <div style={{ textAlign: 'center', padding: 20 }}>
                    <Spin />
                </div>
            ) : (
                <Form form={form} layout="vertical" onFinish={handleFinish}>
                    <Form.Item 
                        name="action" 
                        label="Select Action" 
                        rules={[{ required: true, message: 'Please select an action' }]}
                    >
                        <Select placeholder="Choose an action">
                            {availableActions.map(action => (
                                <Option key={action} value={action}>{action}</Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item name="note" label="Remarks / Notes">
                        <TextArea rows={4} placeholder="Add comments here..." />
                    </Form.Item>

                    <div style={{ textAlign: 'right' }}>
                        <Button onClick={onClose} style={{ marginRight: 8 }}>
                            Cancel
                        </Button>
                        <Button type="primary" htmlType="submit" loading={submitting}>
                            Submit
                        </Button>
                    </div>
                </Form>
            )}
        </Modal>
    );
};

export default DocumentActionModal;
