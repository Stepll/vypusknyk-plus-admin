import type { ReactNode } from 'react'
import { Segmented } from 'antd'
import { AppstoreOutlined, ShoppingCartOutlined, UnorderedListOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'

const PATHS = { list: '/orders', board: '/orders/board' }

/** Title, the switch between the table and the board, and the filters of the current view */
export default function OrdersHeader({ view, children }: { view: keyof typeof PATHS; children?: ReactNode }) {
  const navigate = useNavigate()
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 40, height: 40, borderRadius: 10,
          background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 18,
        }}>
          <ShoppingCartOutlined />
        </div>
        <div style={{ marginRight: 16 }}>
          <h2 style={{ fontSize: 20, fontWeight: 600, color: '#1a1a2e', margin: 0 }}>Замовлення</h2>
          <p style={{ color: '#8c8c8c', fontSize: 13, margin: 0 }}>Управління замовленнями клієнтів</p>
        </div>
        <Segmented
          value={view}
          onChange={v => navigate(PATHS[v])}
          options={[
            { value: 'list' as const, icon: <UnorderedListOutlined />, label: 'Список' },
            { value: 'board' as const, icon: <AppstoreOutlined />, label: 'Дошка' },
          ]}
        />
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 16 }}>{children}</div>
    </div>
  )
}
