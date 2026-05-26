import type { DashboardVO } from '@/api/dashboard'

// 时间倍率：不同时间段数据量级不同
const SCALE: Record<string, number> = { today: 0.05, week: 0.25, month: 1, quarter: 3, year: 12, custom: 1 }

// 生成 X 轴标签
function xAxis(timeRange: string) {
  const now = new Date()
  if (timeRange === 'today') return Array.from({ length: 12 }, (_, i) => `${i * 2}:00`)
  if (timeRange === 'week') return ['周一','周二','周三','周四','周五','周六','周日']
  if (timeRange === 'month') {
    return Array.from({ length: 14 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - 13 + i * 2)
      return `${d.getMonth()+1}/${d.getDate()}`
    })
  }
  if (timeRange === 'quarter') return ['第1月','第2月','第3月']
  if (timeRange === 'year') return ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月']
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - 6 + i)
    return `${d.getMonth()+1}/${d.getDate()}`
  })
}

// 带随机波动的数据序列
function series(base: number, len: number, noise = 0.3) {
  return Array.from({ length: len }, () => Math.max(0, Math.round(base * (1 + (Math.random() - 0.5) * noise))))
}

function r(base: number, s: number) { return Math.round(base * s) }

export function getMockDashboard(roleCode: string, timeRange = 'month'): DashboardVO {
  const s = SCALE[timeRange] ?? 1
  const ax = xAxis(timeRange)
  const n = ax.length

  const BUILDERS: Record<string, () => DashboardVO> = {
    salesman: () => ({
      cards: [
        { key: 'total',      title: '我的订单总数', value: r(128, s),  change: '+12.5%', trend: 'up' },
        { key: 'pending',    title: '待处理订单',   value: r(7, s),    link: '/order' },
        { key: 'inProgress', title: '进行中订单',   value: r(43, s) },
        { key: 'done',       title: '已完成订单',   value: r(78, s),   change: `完成率 ${(60 + s).toFixed(1)}%`, trend: 'up' },
      ],
      charts: [
        { key: 'trend', title: '订单趋势', type: 'line', data: { xAxis: ax, series: [
          { name: '新建', data: series(r(5,s)||1, n) },
          { name: '完成', data: series(r(4,s)||1, n) },
          { name: '驳回', data: series(r(1,s)||1, n, .5) },
        ]}},
        { key: 'phase', title: '订单阶段分布', type: 'pie', data: { items: [
          { name: '待审核', value: r(7,s) }, { name: '设计中', value: r(15,s) },
          { name: '生产中', value: r(18,s) }, { name: '质检中', value: r(5,s) }, { name: '已完成', value: r(78,s) },
        ]}},
      ],
      todos: [
        { id: 1, title: '待审核修改申请', count: r(3,s)||1, link: '/order', urgent: true },
        { id: 2, title: '被驳回需重新提交', count: r(2,s)||1, link: '/order' },
      ],
    }),

    designer: () => ({
      cards: [
        { key: 'total',     title: '我的工单总数', value: r(56,s),  change: '+8.3%', trend: 'up' },
        { key: 'waiting',   title: '待开始工单',   value: r(4,s) },
        { key: 'designing', title: '设计中工单',   value: r(11,s) },
        { key: 'reviewing', title: '待审核工单',   value: r(6,s) },
        { key: 'done',      title: '已完成工单',   value: r(35,s),  change: '通过率 92%', trend: 'up' },
      ],
      charts: [
        { key: 'trend', title: '工单完成趋势', type: 'line', data: { xAxis: ax, series: [
          { name: '新接', data: series(r(3,s)||1, n) },
          { name: '完成', data: series(r(2,s)||1, n) },
          { name: '驳回', data: series(1, n, .4) },
        ]}},
        { key: 'status', title: '工单状态分布', type: 'pie', data: { items: [
          { name: '待开始', value: r(4,s) }, { name: '设计中', value: r(11,s) },
          { name: '待审核', value: r(6,s) }, { name: '已完成', value: r(35,s) },
        ]}},
      ],
      todos: [
        { id: 1, title: '加急工单待处理', count: r(2,s)||1, link: '/design', urgent: true },
        { id: 2, title: '待开始工单',     count: r(4,s)||1, link: '/design' },
      ],
    }),

    production: () => ({
      cards: [
        { key: 'total',     title: '我的任务总数', value: r(72,s),  change: '+5.1%', trend: 'up' },
        { key: 'waiting',   title: '待开始任务',   value: r(8,s) },
        { key: 'producing', title: '生产中任务',   value: r(19,s) },
        { key: 'qc',        title: '待质检任务',   value: r(5,s) },
        { key: 'done',      title: '已完成任务',   value: r(40,s),  change: '返工率 2.5%', trend: 'down' },
      ],
      charts: [
        { key: 'trend', title: '任务完成趋势', type: 'line', data: { xAxis: ax, series: [
          { name: '新接', data: series(r(5,s)||1, n) },
          { name: '完成', data: series(r(3,s)||1, n) },
          { name: '返工', data: series(1, n, .4) },
        ]}},
        { key: 'status', title: '任务状态分布', type: 'pie', data: { items: [
          { name: '待开始', value: r(8,s) }, { name: '生产中', value: r(19,s) },
          { name: '待质检', value: r(5,s) }, { name: '已完成', value: r(40,s) },
        ]}},
      ],
      todos: [
        { id: 1, title: '加急任务待处理', count: r(3,s)||1, link: '/manufacture', urgent: true },
        { id: 2, title: '待开始任务',     count: r(8,s)||1, link: '/manufacture' },
      ],
    }),

    quality: () => ({
      cards: [
        { key: 'pending',  title: '待质检任务',   value: r(14,s),   change: `+${r(3,s)}`, trend: 'up' },
        { key: 'today',    title: timeRange === 'today' ? '今日已质检' : '期间已质检', value: r(9,s) },
        { key: 'passRate', title: '质检通过率',   value: `${(92 + Math.random()*4).toFixed(1)}%`, change: '+1.3%', trend: 'up' },
        { key: 'rework',   title: '返工任务数',   value: r(3,s) },
        { key: 'avgTime',  title: '平均质检时长', value: 28, unit: '分钟' },
      ],
      charts: [
        { key: 'trend', title: '质检结果趋势', type: 'line', data: { xAxis: ax, series: [
          { name: '通过', data: series(r(6,s)||1, n) },
          { name: '返工', data: series(1, n, .5) },
        ]}},
        { key: 'issues', title: '质量问题分类', type: 'bar', data: {
          xAxis: ['尺寸偏差','表面瑕疵','材料问题','装配错误','其他'],
          series: [{ name: '问题数', data: [r(12,s),r(8,s),r(5,s),r(3,s),r(2,s)] }],
        }},
      ],
      todos: [
        { id: 1, title: '待质检任务', count: r(14,s)||1, link: '/quality', urgent: true },
        { id: 2, title: '返工任务跟进', count: r(3,s)||1, link: '/quality' },
      ],
    }),

    finance: () => {
      const base = r(128, s)
      return {
        cards: [
          { key: 'total',    title: '订单总金额',     value: `¥ ${(base * 10032).toLocaleString()}`, change: '+18.2%', trend: 'up' },
          { key: 'paid',     title: '已收款金额',     value: `¥ ${Math.round(base * 10032 * .77).toLocaleString()}`, change: `收款率 ${(74+s).toFixed(1)}%`, trend: 'up' },
          { key: 'unpaid',   title: '待收款金额',     value: `¥ ${Math.round(base * 10032 * .23).toLocaleString()}` },
          { key: 'overdue',  title: '逾期未收款',     value: `¥ ${Math.round(base * 10032 * .03).toLocaleString()}`, trend: 'down' },
          { key: 'newMonth', title: '新增订单额',     value: `¥ ${Math.round(base * 2430).toLocaleString()}`, change: '+9.4%', trend: 'up' },
          { key: 'avg',      title: '平均订单金额',   value: `¥ ${(8640).toLocaleString()}` },
        ],
        charts: [
          { key: 'trend', title: '订单金额趋势（万元）', type: 'line', data: { xAxis: ax, series: [
            { name: '订单总额', data: series(r(100,s)||1, n, .2) },
            { name: '已收款',   data: series(r(77,s)||1, n, .2) },
            { name: '待收款',   data: series(r(23,s)||1, n, .3) },
          ]}},
          { key: 'payStatus', title: '收款状态分布', type: 'pie', data: { items: [
            { name: '已收款', value: r(986400,s) }, { name: '部分收款', value: r(156200,s) }, { name: '未收款', value: r(142000,s) },
          ]}},
          { key: 'dept', title: '部门业绩对比（万元）', type: 'bar', data: {
            xAxis: ['华东区','华南区','华北区','西南区'],
            series: [{ name: '订单金额', data: [r(42,s),r(38,s),r(31,s),r(17,s)] }],
          }},
        ],
        todos: [
          { id: 1, title: '逾期未收款订单', count: r(5,s)||1, link: '/finance', urgent: true },
          { id: 2, title: '本周到期应收款', count: r(8,s)||1, link: '/finance' },
        ],
      }
    },

    company_admin: () => ({
      cards: [
        { key: 'total',      title: '订单总量',     value: r(1842,s), change: '+15.3%', trend: 'up' },
        { key: 'doneRate',   title: '订单完成率',   value: `${(66+s*0.5).toFixed(1)}%`, change: '+2.1%', trend: 'up' },
        { key: 'avgCycle',   title: '平均订单周期', value: 12, unit: '天' },
        { key: 'abnormal',   title: '异常订单数',   value: r(23,s), change: '异常率 1.2%', trend: 'down' },
        { key: 'efficiency', title: '人均完成订单', value: r(18,s), unit: '单/人' },
      ],
      charts: [
        { key: 'funnel', title: '订单全流程漏斗', type: 'funnel', data: { items: [
          { name: '创建', value: r(1842,s) }, { name: '审核通过', value: r(1720,s) },
          { name: '设计完成', value: r(1580,s) }, { name: '生产完成', value: r(1490,s) },
          { name: '质检通过', value: r(1420,s) }, { name: '已出库', value: r(1380,s) }, { name: '已完成', value: r(1260,s) },
        ]}},
        { key: 'trend', title: '订单趋势分析', type: 'line', data: { xAxis: ax, series: [
          { name: '新建', data: series(r(350,s)||1, n, .15) },
          { name: '完成', data: series(r(300,s)||1, n, .15) },
          { name: '取消', data: series(r(15,s)||1, n, .4) },
        ]}},
        { key: 'phase', title: '各阶段订单分布', type: 'bar', data: {
          xAxis: ['待审核','设计中','生产中','质检中','入库中','出库中','已完成'],
          series: [{ name: '订单数', data: [r(45,s),r(128,s),r(203,s),r(67,s),r(89,s),r(54,s),r(1260,s)] }],
        }},
      ],
      todos: [
        { id: 1, title: '当前异常订单',     count: r(23,s)||1, link: '/order', urgent: true },
        { id: 2, title: '今日新增订单',     count: r(42,s)||1, link: '/order' },
        { id: 3, title: '各阶段待处理任务', count: r(586,s)||1, link: '/order' },
      ],
    }),
  }

  const builder = BUILDERS[roleCode]
  if (builder) return builder()

  // 通用模板
  return {
    cards: [
      { key: 'total',      title: '订单总数', value: r(86,s) },
      { key: 'inProgress', title: '进行中',   value: r(32,s) },
      { key: 'done',       title: '已完成',   value: r(54,s) },
      { key: 'week',       title: '新增订单', value: r(12,s), change: `+${r(4,s)}`, trend: 'up' },
    ],
    charts: [
      { key: 'trend', title: '订单趋势', type: 'line', data: { xAxis: ax, series: [
        { name: '新增订单', data: series(r(4,s)||1, n) },
      ]}},
      { key: 'phase', title: '订单阶段分布', type: 'pie', data: { items: [
        { name: '进行中', value: r(32,s) }, { name: '已完成', value: r(54,s) },
      ]}},
    ],
    todos: [{ id: 1, title: '待处理订单', count: r(5,s)||1, link: '/order' }],
  }
}
