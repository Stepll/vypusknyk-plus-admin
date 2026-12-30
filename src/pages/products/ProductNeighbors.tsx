import { useEffect, useState } from 'react'
import { Button, Modal, Tooltip } from 'antd'
import { LeftOutlined, RightOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { productsStore } from '../../stores/ProductsStore'
import type { ProductNeighbors as Neighbors } from '../../api/types'

interface Props {
  productId: number
  /** The form has changes that are not saved */
  changed: boolean
  /** Answers whether the product was saved */
  onSave: () => Promise<boolean>
}

/** Goes to the products before and after this one in the list, with the filter and search chosen there */
export default function ProductNeighbors({ productId, changed, onSave }: Props) {
  const navigate = useNavigate()
  const [neighbors, setNeighbors] = useState<Neighbors | null>(null)
  const [target, setTarget] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let left = false
    productsStore.neighborsOf(productId).then(n => { if (!left) setNeighbors(n) }).catch(() => {})
    return () => { left = true }
  }, [productId])

  const open = (id: number) => {
    setTarget(null)
    navigate(`/products/${id}`)
  }

  const saveAndOpen = async (id: number) => {
    setSaving(true)
    const saved = await onSave()
    setSaving(false)
    if (saved) open(id)
    else setTarget(null) // the form shows what is wrong
  }

  const button = (id: number | null | undefined, label: string, icon: React.ReactNode) => (
    <Tooltip title={id ? `${label} (ID: ${id})` : undefined}>
      <Button
        size="small"
        icon={icon}
        disabled={!id}
        aria-label={label}
        onClick={() => id && (changed ? setTarget(id) : open(id))}
      />
    </Tooltip>
  )

  return (
    <>
      {button(neighbors?.previousId, 'Попередній товар', <LeftOutlined />)}
      {button(neighbors?.nextId, 'Наступний товар', <RightOutlined />)}
      <Modal
        open={target !== null}
        title="Зберегти зміни в цьому товарі?"
        onCancel={() => setTarget(null)}
        footer={[
          <Button key="skip" disabled={saving} onClick={() => target && open(target)}>Не зберігати</Button>,
          <Button key="save" type="primary" loading={saving} onClick={() => target && saveAndOpen(target)}>Зберегти й перейти</Button>,
        ]}
      >
        Ви змінили товар, але ще не зберегли його.
      </Modal>
    </>
  )
}
