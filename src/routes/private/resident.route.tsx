import type { ReactElement } from 'react'
import { Navigate, Route } from 'react-router-dom'
import MyAppointment from '@/pages/MyAppointment'

import config from '@/config/config'
import { lazyLoad } from '@/utils/lazyLoad'

const residentRoutes = (
  <>
    <Route path={config.profilePath} element={lazyLoad(() => import('@/pages/Profile'))} />
    <Route path={config.contactRequestPath} element={lazyLoad(() => import('@/pages/ContactRequest'))} />
    <Route path="/resident/contact-requests" element={<Navigate to={config.contactRequestPath} replace />} />
    <Route path="/resident/my-appointments" element={<MyAppointment />} />
    <Route path={config.contractPath} element={lazyLoad(() => import('@/pages/Contracts'))} />
    <Route path={config.myRoomPath} element={lazyLoad(() => import('@/pages/MyRoom'))} />
    <Route path={config.maintenancePath} element={lazyLoad(() => import('@/pages/Maintenance'))} />
    <Route path={config.myInvoicePath} element={lazyLoad(() => import('@/pages/Invoice'))} />
    <Route path={config.settingPath} element={lazyLoad(() => import('@/pages/SettingLandlord'))} />
    {/* <Route path={config.washerPath} element={lazyLoad(() => import('@/pages/Washer'))} /> */}
  </>
) as ReactElement

export default residentRoutes