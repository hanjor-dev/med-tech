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

    area_manager: () => ({
      cards: [
        { key: 'deptTotalOrders',    title: '部门订单总数', value: r(428,s),  change: '+8.3%', trend: 'up' as const },
        { key: 'pendingReviewOrders',title: '待审核订单',   value: r(15,s),   link: '/order?status=pending_review' },
        { key: 'inProgressOrders',   title: '进行中订单',   value: r(126,s) },
        { key: 'completedOrders',    title: '已完成订单',   value: r(287,s),  change: '完成率 67%' },
        { key: 'rejectedOrders',     title: '驳回订单数',   value: r(12,s),   change: '驳回率 2.8%', trend: 'down' as const },
        { key: 'avgOrdersPerPerson', title: '人均订单量',   value: r(71,s),   unit: '单/人' },
      ],
      charts: [
        { key: 'deptOrderTrend', title: '部门订单趋势', type: 'line' as const, data: { xAxis: ax, series: [
          { name: '新建', data: series(r(50,s)||1, n) },
          { name: '完成', data: series(r(40,s)||1, n) },
          { name: '驳回', data: series(r(3,s)||1, n, .5) },
        ]}},
        { key: 'salesmanPerformance', title: '业务员业绩对比', type: 'bar' as const, data: {
          xAxis: ['张三','李四','王五','赵六','钱七','孙八'],
          series: [
            { name: '完成订单', data: [r(52,s),r(48,s),r(45,s),r(42,s),r(38,s),r(35,s)] },
            { name: '进行中',   data: [r(18,s),r(22,s),r(20,s),r(25,s),r(28,s),r(24,s)] },
          ],
        }},
        { key: 'phaseDistribution', title: '订单阶段分布', type: 'ring' as const, data: { items: [
          { name: '待审核', value: r(15,s) }, { name: '设计中', value: r(42,s) },
          { name: '生产中', value: r(38,s) }, { name: '质检中', value: r(28,s) }, { name: '已完成', value: r(287,s) },
        ]}},
      ],
      todos: [
        { id: 1, title: '待审核订单', count: r(15,s)||1, link: '/order?status=pending_review' },
        { id: 2, title: '超时未处理订单', count: r(2,s)||1, link: '/order?status=overtime', urgent: true },
      ],
    }),

    design_manager: () => ({
      cards: [
        { key: 'teamTotalOrders',    title: '团队工单总数', value: r(342,s),  change: '+7.8%', trend: 'up' as const },
        { key: 'unassignedOrders',   title: '待分配工单',   value: r(18,s),   link: '/production/workorder?status=unassigned' },
        { key: 'inDesignOrders',     title: '设计中工单',   value: r(95,s) },
        { key: 'pendingReviewOrders',title: '待审核工单',   value: r(32,s) },
        { key: 'reviewPassRate',     title: '审核通过率',   value: `${(89+Math.random()*4).toFixed(1)}%`, change: '+2.5%', trend: 'up' as const },
        { key: 'avgCompleteDuration',title: '平均完成时长', value: 22.5, unit: '小时' },
      ],
      charts: [
        { key: 'designerWorkload', title: '设计师工作负载', type: 'bar' as const, data: {
          xAxis: ['张三','李四','王五','赵六','钱七','孙八'],
          series: [
            { name: '设计中', data: [r(8,s),r(10,s),r(12,s),r(14,s),r(11,s),r(13,s)] },
            { name: '已完成', data: [r(42,s),r(38,s),r(45,s),r(40,s),r(43,s),r(41,s)] },
          ],
        }},
        { key: 'reviewPassRateTrend', title: '审核通过率趋势', type: 'line' as const, data: { xAxis: ax, series: [
          { name: '通过率', data: series(90, n, .05) },
        ]}},
        { key: 'orderFlowFunnel', title: '工单流转漏斗', type: 'funnel' as const, data: { items: [
          { name: '待分配', value: r(18,s) }, { name: '设计中', value: r(95,s) },
          { name: '待审核', value: r(32,s) }, { name: '已完成', value: r(197,s) },
        ]}},
      ],
      todos: [
        { id: 1, title: '待分配工单', count: r(18,s)||1, link: '/production/workorder?status=unassigned' },
        { id: 2, title: '超时未完成工单', count: r(3,s)||1, link: '/production/workorder?status=overtime', urgent: true },
      ],
    }),

    production_manager: () => ({
      cards: [
        { key: 'teamTotalTasks',       title: '团队任务总数', value: r(385,s),  change: '+8.5%', trend: 'up' as const },
        { key: 'inProductionTasks',    title: '生产中任务',   value: r(118,s) },
        { key: 'pendingQcTasks',       title: '待质检任务',   value: r(45,s) },
        { key: 'qcPassRate',           title: '质检通过率',   value: `${(92+Math.random()*4).toFixed(1)}%`, change: '+1.8%', trend: 'up' as const },
        { key: 'avgProductionDuration',title: '平均生产时长', value: 28.5, unit: '小时' },
      ],
      charts: [
        { key: 'workerWorkload', title: '生产员工作负载', type: 'bar' as const, data: {
          xAxis: ['张三','李四','王五','赵六','钱七','孙八'],
          series: [
            { name: '生产中', data: [r(10,s),r(12,s),r(11,s),r(13,s),r(9,s),r(11,s)] },
            { name: '已完成', data: [r(32,s),r(28,s),r(35,s),r(30,s),r(33,s),r(31,s)] },
          ],
        }},
        { key: 'qcPassRateTrend', title: '质检通过率趋势', type: 'line' as const, data: { xAxis: ax, series: [
          { name: '通过率', data: series(93, n, .04) },
        ]}},
        { key: 'productionFlowFunnel', title: '生产流转漏斗', type: 'funnel' as const, data: { items: [
          { name: '生产中', value: r(118,s) }, { name: '待质检', value: r(45,s) }, { name: '已完成', value: r(200,s) },
        ]}},
      ],
      todos: [
        { id: 1, title: '待质检任务', count: r(45,s)||1, link: '/production/task?status=pending_qc' },
        { id: 2, title: '超时未完成任务', count: r(4,s)||1, link: '/production/task?status=overtime', urgent: true },
      ],
    }),

    warehouse: () => ({
      cards: [
        { key: 'pendingInboundTasks', title: '待入库任务', value: r(38,s),  link: '/warehouse/inbound?status=pending' },
        { key: 'todayInbound',        title: '今日入库数', value: r(26,s),  change: '+4.2%', trend: 'up' as const },
        { key: 'currentStock',        title: '当前库存总量',value: r(142,s), unit: '单' },
        { key: 'pendingOutboundTasks',title: '待出库任务', value: r(52,s),  link: '/warehouse/outbound?status=pending' },
        { key: 'todayOutbound',       title: '今日出库数', value: r(31,s),  change: '+6.8%', trend: 'up' as const },
      ],
      charts: [
        { key: 'inOutboundTrend', title: '出入库趋势', type: 'line' as const, data: { xAxis: ax, series: [
          { name: '入库数量', data: series(r(25,s)||1, n) },
          { name: '出库数量', data: series(r(28,s)||1, n) },
        ]}},
        { key: 'stockDistribution', title: '库存产品分布', type: 'pie' as const, data: { items: [
          { name: '膝关节假体', value: r(45,s) }, { name: '髋关节假体', value: r(38,s) },
          { name: '脊柱植入物', value: r(32,s) }, { name: '其他产品',   value: r(27,s) },
        ]}},
      ],
      todos: [
        { id: 1, title: '待入库任务', count: r(38,s)||1, link: '/warehouse/inbound?status=pending' },
        { id: 2, title: '待出库任务', count: r(52,s)||1, link: '/warehouse/outbound?status=pending' },
        { id: 3, title: '库存预警（超30天未出库）', count: r(5,s)||1, link: '/warehouse/inventory?alert=overdue', urgent: true },
      ],
    }),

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

    super_admin: () => ({
      cards: [
        { key: 'totalOrders',    title: '订单总量',     value: r(1842,s), change: '+15.3%', trend: 'up' as const },
        { key: 'completionRate', title: '订单完成率',   value: `${(66+s*0.5).toFixed(1)}%`, change: '+2.1%', trend: 'up' as const },
        { key: 'avgOrderCycle',  title: '平均订单周期', value: 12, unit: '天' },
        { key: 'abnormalOrders', title: '异常订单数',   value: r(23,s), change: '异常率 1.2%', trend: 'down' as const },
        { key: 'teamEfficiency', title: '人均完成订单', value: r(18,s), unit: '单/人' },
        { key: 'activeUsers',    title: '系统活跃用户', value: r(156,s), unit: '人', change: '+5.8%', trend: 'up' as const },
        { key: 'dataGrowth',     title: '数据增长',     value: `${(10+Math.random()*5).toFixed(1)}%`, change: '本月新增数据', trend: 'up' as const },
      ],
      charts: [
        { key: 'orderFunnel', title: '订单全流程漏斗', type: 'funnel' as const, data: { items: [
          { name: '创建', value: r(1842,s) }, { name: '审核通过', value: r(1720,s) },
          { name: '设计完成', value: r(1580,s) }, { name: '生产完成', value: r(1490,s) },
          { name: '质检通过', value: r(1420,s) }, { name: '已出库', value: r(1380,s) }, { name: '已完成', value: r(1260,s) },
        ]}},
        { key: 'orderTrend', title: '订单趋势分析', type: 'line' as const, data: { xAxis: ax, series: [
          { name: '新建', data: series(r(350,s)||1, n, .15) },
          { name: '完成', data: series(r(300,s)||1, n, .15) },
          { name: '取消', data: series(r(15,s)||1, n, .4) },
        ]}},
        { key: 'deptMatrix', title: '部门业绩对比', type: 'bar' as const, data: {
          xAxis: ['华南区','华东区','华北区','西南区','华中区'],
          series: [{ name: '订单数', data: [r(428,s),r(385,s),r(342,s),r(298,s),r(256,s)] }],
        }},
        { key: 'phaseDuration', title: '各阶段平均耗时', type: 'bar' as const, data: {
          xAxis: ['审核','设计','生产','质检','出库'],
          series: [{ name: '平均耗时（小时）', data: [24, 96, 192, 72, 48] }],
        }},
        { key: 'userActivityHeatmap', title: '用户活跃度分析', type: 'heatmap' as const, data: {
          xAxis: ['00:00','04:00','08:00','12:00','16:00','20:00'],
          yAxis: ['周日','周六','周五','周四','周三','周二','周一'],
          items: [
            [0,0,15],[1,0,22],[2,0,45],[3,0,68],[4,0,52],[5,0,28],
            [0,1,12],[1,1,18],[2,1,38],[3,1,55],[4,1,45],[5,1,22],
            [0,2,18],[1,2,28],[2,2,52],[3,2,78],[4,2,62],[5,2,35],
            [0,3,22],[1,3,32],[2,3,58],[3,3,85],[4,3,68],[5,3,38],
            [0,4,20],[1,4,30],[2,4,55],[3,4,82],[4,4,65],[5,4,36],
            [0,5,16],[1,5,25],[2,5,48],[3,5,72],[4,5,58],[5,5,32],
            [0,6,10],[1,6,15],[2,6,32],[3,6,48],[4,6,38],[5,6,20],
          ],
        }},
      ],
      todos: [
        { id: 1, title: '待审核订单', count: r(65,s)||1, link: '/order?status=pending_review' },
        { id: 2, title: '异常订单需处理', count: r(38,s)||1, link: '/order?status=abnormal', urgent: true },
        { id: 3, title: '系统响应时间异常', link: '/system/monitor', urgent: true },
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
