import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Button, Card, Col, Descriptions, Drawer, Form, Input, Popconfirm, Row, Select, Spin, Tag, message } from 'antd'
import { ArrowLeftOutlined, CrownOutlined, DeleteOutlined, EditOutlined, LockOutlined } from '@ant-design/icons'
import { getAdmin, changeAdminInfo, changeAdminPassword, changeAdminRole, deleteAdmin } from '../../api/admins'
import { getRoles } from '../../api/roles'
import type { AdminAdminDetail, RoleResponse } from '../../api/types'
import { authStore } from '../../stores/AuthStore'
import { observer } from 'mobx-react-lite'
import AdminLogsCard from './AdminLogsCard'
import AdminSecurityCard from './AdminSecurityCard'

const AdminDetailPage = observer(() => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [admin, setAdmin] = useState<AdminAdminDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [roles, setRoles] = useState<RoleResponse[]>([])
  const [passwordDrawerOpen, setPasswordDrawerOpen] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)
  const [changingRole, setChangingRole] = useState(false)
  const [editingRole, setEditingRole] = useState(false)
  const [roleSelectOpen, setRoleSelectOpen] = useState(false)
  const [infoOpen, setInfoOpen] = useState(false)
  const [savingInfo, setSavingInfo] = useState(false)
  const [form] = Form.useForm()
  const [infoForm] = Form.useForm()

  const adminId = Number(id)
  const isSuperAdmin = authStore.isSuperAdmin
  const isOwnPage = authStore.admin?.id === adminId
  const isActive = !admin?.isDeleted
  const canChangeOwnData = isActive && (isSuperAdmin || isOwnPage)
  const canChangeRole = isActive && isSuperAdmin
  const canSeeLogs = isOwnPage || authStore.canOpen('history')
  const canDelete = isActive && !isOwnPage && authStore.canOpen('admins')

  useEffect(() => {
    getAdmin(adminId)
      .then(setAdmin)
      .catch(() => { message.error('Не вдалося завантажити адміна'); navigate('/admins') })
      .finally(() => setLoading(false))

    if (isSuperAdmin) {
      getRoles().then(setRoles)
    }
  }, [adminId, navigate, isSuperAdmin])

  const handlePasswordSave = async (values: { newPassword: string; currentPassword?: string }) => {
    setSavingPassword(true)
    try {
      await changeAdminPassword(adminId, values.newPassword, values.currentPassword)
      // The server ends every session of this admin, this one too
      if (isOwnPage) {
        message.success('Пароль змінено. Увійдіть з новим паролем')
        authStore.logout()
        navigate('/login')
        return
      }
      message.success('Пароль змінено')
      setPasswordDrawerOpen(false)
      form.resetFields()
    } catch (e) {
      message.error((e as Error).message)
    } finally {
      setSavingPassword(false)
    }
  }

  const handleInfoSave = async (values: { fullName: string; email?: string }) => {
    setSavingInfo(true)
    try {
      const updated = await changeAdminInfo(adminId, values)
      setAdmin(updated)
      if (isOwnPage) authStore.updateInfo({ fullName: updated.fullName, email: updated.email })
      message.success('Дані збережено')
      setInfoOpen(false)
    } catch (e) {
      message.error((e as Error).message)
    } finally {
      setSavingInfo(false)
    }
  }

  const handleDelete = async () => {
    try {
      await deleteAdmin(adminId)
      message.success('Адміна видалено')
      navigate('/admins')
    } catch (e) {
      message.error((e as Error).message)
    }
  }

  const startEditRole = () => {
    setEditingRole(true)
    setRoleSelectOpen(true)
  }

  const handleRoleChange = async (roleId: number | null) => {
    if (!admin) return
    setEditingRole(false)
    setRoleSelectOpen(false)
    setChangingRole(true)
    try {
      const updated = await changeAdminRole(adminId, roleId)
      setAdmin(updated)
      message.success('Роль змінено')
    } catch {
      message.error('Помилка при зміні ролі')
    } finally {
      setChangingRole(false)
    }
  }

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><Spin size="large" /></div>
  }

  if (!admin) return null

  const fmt = (v: string | null) => v
    ? new Date(v).toLocaleString('uk-UA', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : '–'

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
        <Button icon={<ArrowLeftOutlined />} type="text" onClick={() => navigate('/admins')} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10,
            background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 18,
          }}>
            <CrownOutlined />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h2 style={{ fontSize: 20, fontWeight: 600, color: '#1a1a2e', margin: 0 }}>{admin.fullName}</h2>
              {admin.role && <Tag color={admin.role.color}>{admin.role.name}</Tag>}
              {admin.isDeleted && <Tag>Видалений</Tag>}
            </div>
            <p style={{ color: '#8c8c8c', fontSize: 13, margin: 0 }}>{admin.email}</p>
          </div>
        </div>
        {canDelete && (
          <Popconfirm
            title="Видалити адміна?"
            description="Доступ до адмінки зникне одразу, його дії лишаться в історії."
            okText="Видалити"
            cancelText="Скасувати"
            okButtonProps={{ danger: true }}
            onConfirm={handleDelete}
          >
            <Button danger icon={<DeleteOutlined />}>Видалити</Button>
          </Popconfirm>
        )}
      </div>

      <Row gutter={24} align="top">
        <Col xs={24} lg={8}>
          <Card
            style={{ borderRadius: 12, marginBottom: 16 }}
            title={<span style={{ fontSize: 14, fontWeight: 600 }}>Інформація</span>}
            extra={canChangeOwnData && (
              <Button size="small" icon={<EditOutlined />} onClick={() => setInfoOpen(true)}>Редагувати</Button>
            )}
          >
            <Descriptions column={1} size="small" styles={{ label: { color: '#8c8c8c' } }}>
              <Descriptions.Item label="Ім'я">{admin.fullName}</Descriptions.Item>
              <Descriptions.Item label="Email">{admin.email}</Descriptions.Item>
              <Descriptions.Item label="Роль">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  {editingRole && canChangeRole ? (
                    <Select
                      variant="borderless"
                      size="small"
                      open={roleSelectOpen}
                      onOpenChange={open => {
                        setRoleSelectOpen(open)
                        if (!open) setEditingRole(false)
                      }}
                      value={admin.role?.id ?? null}
                      onChange={handleRoleChange}
                      loading={changingRole}
                      allowClear
                      placeholder="Без ролі"
                      style={{ minWidth: 140, marginLeft: -7 }}
                      options={roles.map(r => ({
                        value: r.id,
                        label: <Tag color={r.color} style={{ margin: 0 }}>{r.name}</Tag>,
                      }))}
                    />
                  ) : (
                    <>
                      {admin.role
                        ? <Tag color={admin.role.color}>{admin.role.name}</Tag>
                        : <span style={{ color: '#bfbfbf' }}>Не призначено</span>}
                      {canChangeRole && (
                        <Button
                          type="text"
                          size="small"
                          icon={<EditOutlined style={{ fontSize: 12, color: '#bfbfbf' }} />}
                          onClick={startEditRole}
                          style={{ padding: 0, width: 18, height: 18, minWidth: 0 }}
                        />
                      )}
                    </>
                  )}
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="Доданий">{fmt(admin.createdAt)}</Descriptions.Item>
              <Descriptions.Item label="Останній вхід">{fmt(admin.lastLoginAt)}</Descriptions.Item>
              <Descriptions.Item label="Пароль">
                <Button
                  size="small"
                  icon={<LockOutlined />}
                  disabled={!canChangeOwnData}
                  onClick={() => setPasswordDrawerOpen(true)}
                >
                  Змінити пароль
                </Button>
              </Descriptions.Item>
            </Descriptions>
          </Card>
          {(isSuperAdmin || isOwnPage) && <AdminSecurityCard adminId={adminId} isOwn={isOwnPage} />}
        </Col>

        <Col xs={24} lg={16}>
          {canSeeLogs
            ? <AdminLogsCard key={adminId} adminId={adminId} />
            : <Card style={{ borderRadius: 12 }}>Дії адміна видно тим, хто має право «Історія змін».</Card>}
        </Col>
      </Row>

      <Drawer
        title="Дані адміна"
        open={infoOpen}
        onClose={() => setInfoOpen(false)}
        size={360}
        destroyOnHidden
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Button onClick={() => setInfoOpen(false)}>Скасувати</Button>
            <Button type="primary" loading={savingInfo} onClick={() => infoForm.submit()}>Зберегти</Button>
          </div>
        }
      >
        <Form
          form={infoForm}
          layout="vertical"
          preserve={false}
          initialValues={{ fullName: admin.fullName, email: admin.email }}
          onFinish={handleInfoSave}
        >
          <Form.Item label="Ім'я" name="fullName" rules={[{ required: true, whitespace: true, message: "Введіть ім'я" }]}>
            <Input maxLength={100} />
          </Form.Item>
          {isSuperAdmin && (
            <Form.Item
              label="Email"
              name="email"
              extra="З цим email адмін входить, на нього йдуть листи про вхід з нового пристрою."
              rules={[{ required: true, type: 'email', message: 'Введіть коректний email' }]}
            >
              <Input />
            </Form.Item>
          )}
        </Form>
      </Drawer>

      <Drawer
        title="Змінити пароль"
        open={passwordDrawerOpen}
        onClose={() => { setPasswordDrawerOpen(false); form.resetFields() }}
        width={360}
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Button onClick={() => { setPasswordDrawerOpen(false); form.resetFields() }}>Скасувати</Button>
            <Button type="primary" loading={savingPassword} onClick={() => form.submit()}>Зберегти</Button>
          </div>
        }
      >
        <Form form={form} layout="vertical" onFinish={handlePasswordSave}>
          {isOwnPage && (
            <Form.Item
              label="Поточний пароль"
              name="currentPassword"
              rules={[{ required: true, message: 'Введіть поточний пароль' }]}
            >
              <Input.Password autoComplete="current-password" autoFocus />
            </Form.Item>
          )}
          <Form.Item
            label="Новий пароль"
            name="newPassword"
            rules={[{ required: true, min: 12, message: 'Мінімум 12 символів' }]}
          >
            <Input.Password placeholder="••••••••" autoComplete="new-password" autoFocus={!isOwnPage} />
          </Form.Item>
        </Form>
      </Drawer>
    </div>
  )
})

export default AdminDetailPage
