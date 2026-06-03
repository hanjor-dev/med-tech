import type { DashboardVO } from '@/api/dashboard'

function xAxis(timeRange: string) {
  if (timeRange === 'today') return ['0:00','2:00','4:00','6:00','8:00','10:00','12:00','14:00','16:00','18:00','20:00','22:00']
  if (timeRange === 'week') return ['周一','周二','周三','周四','周五','周六','周日']
  if (timeRange === 'month') return ['5/1','5/3','5/5','5/7','5/9','5/11','5/13','5/15','5/17','5/19','5/21','5/23','5/25','5/27']
  if (timeRange === 'quarter') return ['第1月','第2月','第3月']
  if (timeRange === 'year') return ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月']
  return ['5/25','5/26','5/27','5/28','5/29','5/30','5/31']
}

export function getMockDashboard(roleCode: string, timeRange = 'month'): DashboardVO {
  const ax = xAxis(timeRange)
  const n = ax.length

  // 固定折线/柱状图数据
  const FIXED: Record<string, number[][]> = {
    today:   [[2,5,8,12,18,25,30,28,22,15,10,6],[1,3,6,10,15,20,25,22,18,12,8,4],[0,1,1,2,2,3,3,2,2,1,1,0]],
    week:    [[8,12,15,10,18,6,4],[6,10,12,8,15,5,3],[1,2,1,2,1,0,0]],
    month:   [[12,15,10,18,14,20,16,22,18,25,20,28,24,30],[10,12,8,15,12,18,14,20,16,22,18,25,20,26],[2,3,2,4,3,5,4,5,4,6,5,7,5,8]],
    quarter: [[45,62,78],[38,55,70],[8,12,15]],
    year:    [[20,25,30,28,35,40,38,45,42,50,48,55],[18,22,26,24,30,35,32,40,36,44,42,48],[3,4,5,5,6,7,6,8,7,9,8,10]],
    custom:  [[12,15,10,18,14,20,16],[10,12,8,15,12,18,14],[2,3,2,4,3,5,4]],
  }
  const fd = FIXED[timeRange] ?? FIXED.custom

  const BUILDERS: Record<string, () => DashboardVO> = {
    salesman: () => ({
      cards: [
        { key: 'total',      title: '我的订单总数', value: 12,  change: '+8%', trend: 'up' },
        { key: 'pending',    title: '待处理订单',   value: 7,    link: '/order' },
        { key: 'inProgress', title: '进行中订单',   value: 9 },
        { key: 'done',       title: '已完成订单',   value: 11,   change: '完成率 60%', trend: 'up' },
      ],
      charts: [
        { key: 'trend', title: '订单趋势', type: 'line', data: { xAxis: ax, series: [
          { name: '新建', data: fd[0].slice(0,n) },
          { name: '完成', data: fd[1].slice(0,n) },
          { name: '驳回', data: fd[2].slice(0,n) },
        ]}},
        { key: 'phase', title: '订单阶段分布', type: 'pie', data: { items: [
          { name: '待审核', value: 7 }, { name: '设计中', value: 10 },
          { name: '生产中', value: 12 }, { name: '质检中', value: 5 }, { name: '已完成', value: 14 },
        ]}},
      ],
      todos: [
        { id: 1, title: '待审核修改申请', count: 3, urgent: true },
        { id: 2, title: '被驳回需重新提交', count: 2 },
      ],
    }),

    designer: () => ({
      cards: [
        { key: 'total',     title: '我的工单总数', value: 10,  change: '+8.3%', trend: 'up' },
        { key: 'waiting',   title: '待开始工单',   value: 4 },
        { key: 'designing', title: '设计中工单',   value: 9 },
        { key: 'reviewing', title: '待审核工单',   value: 5 },
        { key: 'done',      title: '已完成工单',   value: 11,  change: '通过率 70%', trend: 'up' },
      ],
      charts: [
        { key: 'trend', title: '工单完成趋势', type: 'line', data: { xAxis: ax, series: [
          { name: '新接', data: fd[0].slice(0,n) },
          { name: '完成', data: fd[1].slice(0,n) },
          { name: '驳回', data: fd[2].slice(0,n) },
        ]}},
        { key: 'status', title: '工单状态分布', type: 'pie', data: { items: [
          { name: '待开始', value: 4 }, { name: '设计中', value: 9 },
          { name: '待审核', value: 5 }, { name: '已完成', value: 11 },
        ]}},
      ],
      todos: [
        { id: 1, title: '加急工单待处理', count: 3, urgent: true },
        { id: 2, title: '待开始工单',     count: 4 },
      ],
    }),

    production: () => ({
      cards: [
        { key: 'waiting',   title: '待生产',   value: 6 },
        { key: 'producing', title: '生产中',   value: 8 },
        { key: 'rework',    title: '返工数',   value: 3 },
        { key: 'total',     title: '生产总数', value: 14, change: '+5.1%', trend: 'up' },
      ],
      charts: [
        { key: 'totalYoy',  title: '生产总数同比', type: 'line', data: { xAxis: ax, series: [
          { name: '本期', data: fd[0].slice(0,n) },
          { name: '同期', data: fd[0].map(v=>Math.round(v*0.88)).slice(0,n) },
        ]}},
        { key: 'totalMom',  title: '生产总数环比', type: 'line', data: { xAxis: ax, series: [
          { name: '本期', data: fd[0].slice(0,n) },
          { name: '上期', data: fd[0].map(v=>Math.round(v*0.92)).slice(0,n) },
        ]}},
        { key: 'reworkYoy', title: '返工数同比', type: 'line', data: { xAxis: ax, series: [
          { name: '本期', data: fd[2].slice(0,n) },
          { name: '同期', data: fd[2].map(v=>Math.round(v*0.9)).slice(0,n) },
        ]}},
        { key: 'reworkMom', title: '返工数环比', type: 'line', data: { xAxis: ax, series: [
          { name: '本期', data: fd[2].slice(0,n) },
          { name: '上期', data: fd[2].map(v=>Math.round(v*0.95)).slice(0,n) },
        ]}},
      ],
      todos: [
        { id: 1, title: '加急任务待处理', count: 3, urgent: true },
        { id: 2, title: '待开始任务',     count: 6 },
      ],
    }),

    quality: () => ({
      cards: [
        { key: 'pending',  title: '待质检任务',   value: 10,   change: '+3', trend: 'up' },
        { key: 'today',    title: timeRange === 'today' ? '今日已质检' : '期间已质检', value: 8 },
        { key: 'passRate', title: '质检通过率',   value: '92%', change: '+3%', trend: 'up' },
        { key: 'rework',   title: '返工任务数',   value: 3 },
        { key: 'avgTime',  title: '平均质检时长', value: 14, unit: '分钟' },
      ],
      charts: [
        { key: 'trend', title: '质检结果趋势', type: 'line', data: { xAxis: ax, series: [
          { name: '通过', data: fd[0].slice(0,n) },
          { name: '返工', data: fd[2].slice(0,n) },
        ]}},
        { key: 'issues', title: '质量问题分类', type: 'bar', data: {
          xAxis: ['尺寸偏差','表面瑕疵','材料问题','装配错误','其他'],
          series: [{ name: '问题数', data: [8,6,5,3,2] }],
        }},
      ],
      todos: [
        { id: 1, title: '待质检任务', count: 10, urgent: true },
        { id: 2, title: '返工任务跟进', count: 3 },
      ],
    }),

    finance: () => ({
      cards: [
        { key: 'total',    title: '订单总金额',   value: '¥ 2,800,000', change: '+8%', trend: 'up' },
        { key: 'paid',     title: '已收款金额',   value: '¥ 2,156,000', change: '收款率 77%', trend: 'up' },
        { key: 'unpaid',   title: '待收款金额',   value: '¥ 644,000' },
        { key: 'overdue',  title: '逾期未收款',   value: '¥ 84,000', trend: 'down' },
        { key: 'newMonth', title: '新增订单额',   value: '¥ 700,000', change: '+6%', trend: 'up' },
        { key: 'avg',      title: '平均订单金额', value: '¥ 233,333' },
      ],
      charts: [
        { key: 'trend', title: '订单金额趋势（万元）', type: 'line', data: { xAxis: ax, series: [
          { name: '订单总额', data: fd[0].slice(0,n) },
          { name: '已收款',   data: fd[1].slice(0,n) },
          { name: '待收款',   data: fd[2].slice(0,n) },
        ]}},
        { key: 'payStatus', title: '收款状态分布', type: 'pie', data: { items: [
          { name: '已收款', value: 14 }, { name: '部分收款', value: 6 }, { name: '未收款', value: 5 },
        ]}},
        { key: 'dept', title: '部门业绩对比（万元）', type: 'bar', data: {
          xAxis: ['华东区','华南区','华北区','西南区'],
          series: [{ name: '订单金额', data: [120,100,90,70] }],
        }},
      ],
      todos: [
        { id: 1, title: '逾期未收款订单', count: 5, urgent: true },
        { id: 2, title: '本周到期应收款', count: 8 },
      ],
    }),

    area_manager: () => ({
      cards: [
        { key: 'deptTotalOrders',    title: '部门订单总数', value: 16,  change: '+8%', trend: 'up' as const },
        { key: 'pendingReviewOrders',title: '待审核订单',   value: 10,   link: '/order?status=pending_review' },
        { key: 'inProgressOrders',   title: '进行中订单',   value: 13 },
        { key: 'completedOrders',    title: '已完成订单',   value: 14,  change: '完成率 67%' },
        { key: 'rejectedOrders',     title: '驳回订单数',   value: 5,   change: '驳回率 4%', trend: 'down' as const },
        { key: 'avgOrdersPerPerson', title: '人均订单量',   value: 9,   unit: '单/人' },
      ],
      charts: [
        { key: 'deptOrderTrend', title: '部门订单趋势', type: 'line' as const, data: { xAxis: ax, series: [
          { name: '新建',     data: fd[0].slice(0,n) },
          { name: '审核通过', data: fd[1].slice(0,n) },
          { name: '设计中',   data: fd[0].map(v=>Math.round(v*0.7)).slice(0,n) },
          { name: '生产中',   data: fd[1].map(v=>Math.round(v*0.8)).slice(0,n) },
          { name: '已完成',   data: fd[1].slice(0,n) },
          { name: '驳回',     data: fd[2].slice(0,n) },
        ]}},
        { key: 'salesmanPerformance', title: '业务员业绩对比', type: 'bar' as const, data: {
          xAxis: ['张三','李四','王五','赵六','钱七','孙八'],
          series: [
            { name: '完成订单', data: [10,9,11,8,10,9] },
            { name: '进行中',   data: [6,8,7,9,5,8] },
          ],
        }},
        { key: 'phaseDistribution', title: '订单阶段分布', type: 'ring' as const, data: { items: [
          { name: '待审核', value: 10 }, { name: '设计中', value: 12 },
          { name: '生产中', value: 11 }, { name: '质检中', value: 8 }, { name: '已完成', value: 14 },
        ]}},
      ],
      todos: [
        { id: 1, title: '待审核订单', count: 10 },
        { id: 2, title: '超时未处理订单', count: 4, urgent: true },
      ],
    }),

    design_manager: () => ({
      cards: [
        { key: 'teamTotalOrders',    title: '团队工单总数', value: 15,  change: '+7%', trend: 'up' as const },
        { key: 'unassignedOrders',   title: '待分配工单',   value: 8,   link: '/production/workorder?status=unassigned' },
        { key: 'inDesignOrders',     title: '设计中工单',   value: 9 },
        { key: 'pendingReviewOrders',title: '待审核工单',   value: 5 },
        { key: 'reviewPassRate',     title: '审核通过率',   value: '88%', change: '+3%', trend: 'up' as const },
        { key: 'avgCompleteDuration',title: '平均完成时长', value: 10, unit: '小时' },
      ],
      charts: [
        { key: 'designerWorkload', title: '设计师工作负载', type: 'bar' as const, data: {
          xAxis: ['张三','李四','王五','赵六','钱七','孙八'],
          series: [
            { name: '设计中', data: [6,8,9,8,7,9] },
            { name: '已完成', data: [10,10,10,10,10,10] },
          ],
        }},
        { key: 'reviewPassRateTrend', title: '审核通过率趋势', type: 'line' as const, data: { xAxis: ax, series: [
          { name: '通过率', data: Array.from({length:n},(_,i)=>[88,90,87,92,89,91,88,93,90,92,91,94,90,95][i]??90) },
        ]}},
        { key: 'orderFlowFunnel', title: '工单流转漏斗', type: 'funnel' as const, data: { items: [
          { name: '待分配', value: 8 }, { name: '设计中', value: 9 },
          { name: '待审核', value: 5 }, { name: '已完成', value: 12 },
        ]}},
      ],
      todos: [
        { id: 1, title: '待分配工单', count: 8 },
        { id: 2, title: '超时未完成工单', count: 5, urgent: true },
      ],
    }),

    production_manager: () => ({
      cards: [
        { key: 'teamTotalTasks',       title: '团队任务总数', value: 15,  change: '+6%', trend: 'up' as const },
        { key: 'inProductionTasks',    title: '生产中任务',   value: 9 },
        { key: 'pendingQcTasks',       title: '待质检任务',   value: 6 },
        { key: 'qcPassRate',           title: '质检通过率',   value: '93%', change: '+2%', trend: 'up' as const },
        { key: 'avgProductionDuration',title: '平均生产时长', value: 10, unit: '小时' },
      ],
      charts: [
        { key: 'workerWorkload', title: '生产员工作负载', type: 'bar' as const, data: {
          xAxis: ['张三','李四','王五','赵六','钱七','孙八'],
          series: [
            { name: '生产中', data: [6,8,7,8,6,7] },
            { name: '已完成', data: [10,9,10,10,10,10] },
          ],
        }},
        { key: 'qcPassRateTrend', title: '质检通过率趋势', type: 'line' as const, data: { xAxis: ax, series: [
          { name: '通过率', data: Array.from({length:n},(_,i)=>[91,93,90,94,92,95,93,96,94,95,93,97,95,96][i]??93) },
        ]}},
        { key: 'productionFlowFunnel', title: '生产流转漏斗', type: 'funnel' as const, data: { items: [
          { name: '生产中', value: 9 }, { name: '待质检', value: 6 }, { name: '已完成', value: 10 },
        ]}},
      ],
      todos: [
        { id: 1, title: '待质检任务', count: 6 },
        { id: 2, title: '超时未完成任务', count: 4, urgent: true },
      ],
    }),

    warehouse: () => ({
      cards: [
        { key: 'pendingInboundTasks', title: '待入库任务', value: 10,  link: '/warehouse/inbound?status=pending' },
        { key: 'todayInbound',        title: '今日入库数', value: 8,  change: '+5%', trend: 'up' as const },
        { key: 'currentStock',        title: '当前库存总量',value: 142, unit: '单' },
        { key: 'todayOutbound',       title: '今日出库数', value: 9,  change: '+4%', trend: 'up' as const },
      ],
      charts: [
        { key: 'inOutboundTrend', title: '出入库趋势', type: 'line' as const, data: { xAxis: ax, series: [
          { name: '入库数量', data: fd[0].slice(0,n) },
          { name: '出库数量', data: fd[1].slice(0,n) },
        ]}},
        { key: 'stockDistribution', title: '库存产品分布', type: 'pie' as const, data: { items: [
          { name: '膝关节假体', value: 48 }, { name: '髋关节假体', value: 42 },
          { name: '脊柱植入物', value: 35 }, { name: '其他产品',   value: 17 },
        ]}},
      ],
      todos: [
        { id: 1, title: '待入库任务', count: 10 },
        { id: 2, title: '待出库任务', count: 12 },
        { id: 3, title: '库存预警（超30天未出库）', count: 5, urgent: true },
      ],
    }),

    company_admin: () => ({
      cards: [
        { key: 'total',      title: '订单总量',     value: 180, change: '+9%', trend: 'up' },
        { key: 'doneRate',   title: '订单完成率',   value: '68%', change: '+3%', trend: 'up' },
        { key: 'avgCycle',   title: '平均订单周期', value: 6, unit: '天' },
        { key: 'activeOrders', title: '各阶段订单', value: 150, change: '进行中订单数' },
        { key: 'abnormal',   title: '异常订单数',   value: 5, change: '异常率 3%', trend: 'down' },
        { key: 'efficiency', title: '人均完成订单', value: 8, unit: '单/人' },
      ],
      charts: [
        { key: 'funnel', title: '订单全流程漏斗', type: 'funnel', data: { items: [
          { name: '创建', value: 180 }, { name: '审核通过', value: 170 },
          { name: '设计完成', value: 160 }, { name: '生产完成', value: 150 },
          { name: '质检通过', value: 140 }, { name: '已出库', value: 130 }, { name: '已完成', value: 120 },
        ]}},
        { key: 'trend', title: '订单趋势分析', type: 'line', data: { xAxis: ax, series: [
          { name: '新建', data: fd[0].slice(0,n) },
          { name: '完成', data: fd[1].slice(0,n) },
          { name: '取消', data: fd[2].slice(0,n) },
        ]}},
        { key: 'phase', title: '各阶段订单分布', type: 'bar', data: {
          xAxis: ['待审核','设计中','生产中','质检中','入库中','出库中','已完成'],
          series: [{ name: '订单数', data: [18,22,28,15,18,14,65] }],
        }},
      ],
      todos: [
        { id: 1, title: '当前异常订单',     count: 5, urgent: true },
        { id: 2, title: '今日新增订单',     count: 12 },
        { id: 3, title: '各阶段待处理任务', count: 38 },
      ],
    }),

    super_admin: () => ({
      cards: [
        { key: 'totalOrders',    title: '订单总量',     value: 180, change: '+9%', trend: 'up' as const },
        { key: 'completionRate', title: '订单完成率',   value: '68%', change: '+3%', trend: 'up' as const },
        { key: 'avgOrderCycle',  title: '平均订单周期', value: 6, unit: '天' },
        { key: 'abnormalOrders', title: '异常订单数',   value: 5, change: '异常率 3%', trend: 'down' as const },
        { key: 'teamEfficiency', title: '人均完成订单', value: 8, unit: '单/人' },
        { key: 'activeUsers',    title: '系统活跃用户', value: 42, unit: '人', change: '+6%', trend: 'up' as const },
        { key: 'dataGrowth',     title: '数据增长',     value: '12%', change: '本月新增数据', trend: 'up' as const },
      ],
      charts: [
        { key: 'orderFunnel', title: '订单全流程漏斗', type: 'funnel' as const, data: { items: [
          { name: '创建', value: 180 }, { name: '审核通过', value: 170 },
          { name: '设计完成', value: 160 }, { name: '生产完成', value: 150 },
          { name: '质检通过', value: 140 }, { name: '已出库', value: 130 }, { name: '已完成', value: 120 },
        ]}},
        { key: 'orderTrend', title: '订单趋势分析', type: 'line' as const, data: { xAxis: ax, series: [
          { name: '新建', data: fd[0].slice(0,n) },
          { name: '完成', data: fd[1].slice(0,n) },
          { name: '取消', data: fd[2].slice(0,n) },
        ]}},
        { key: 'deptMatrix', title: '部门业绩对比', type: 'bar' as const, data: {
          xAxis: ['华南区','华东区','华北区','西南区','华中区'],
          series: [{ name: '订单数', data: [52,48,45,40,35] }],
        }},
        { key: 'phaseDuration', title: '各阶段平均耗时', type: 'bar' as const, data: {
          xAxis: ['审核','设计','生产','质检','出库'],
          series: [{ name: '平均耗时（小时）', data: [8,12,14,10,8] }],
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
      todos: [],
      system: {
        healthStatus: 'healthy' as const,
        avgResponseTime: '120ms',
        onlineUsers: 42,
        avgOrderCycle: '432h',
      },
    }),
  }

  const builder = BUILDERS[roleCode]
  if (builder) return builder()

  return {
    cards: [
      { key: 'total',      title: '订单总数', value: 12 },
      { key: 'inProgress', title: '进行中',   value: 8 },
      { key: 'done',       title: '已完成',   value: 10 },
      { key: 'week',       title: '新增订单', value: 6, change: '+5', trend: 'up' },
    ],
    charts: [
      { key: 'trend', title: '订单趋势', type: 'line', data: { xAxis: ax, series: [
        { name: '新增订单', data: fd[0].slice(0,n) },
      ]}},
      { key: 'phase', title: '订单阶段分布', type: 'pie', data: { items: [
        { name: '进行中', value: 8 }, { name: '已完成', value: 10 },
      ]}},
    ],
    todos: [{ id: 1, title: '待处理订单', count: 5 }],
  }
}
