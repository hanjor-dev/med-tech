import type { DashboardVO } from '@/api/dashboard'

export function getMockDashboard(roleCode: string, timeRange = 'today'): DashboardVO {
  const BUILDERS: Record<string, () => DashboardVO> = {
    salesman: () => ({
      cards: [
        { key: 'totalOrders',      title: '我的订单总数', value: 156, unit: '单', change: '+12.5%', trend: 'up', link: '/order' },
        { key: 'pendingOrders',    title: '待处理订单',   value: 8,   unit: '单', link: '/order?status=1020,1040' },
        { key: 'inProgressOrders', title: '进行中订单',   value: 42,  unit: '单', link: '/order?status=2010,2020,2040,3010,3020,4010,5010,5050,6010' },
        { key: 'completedOrders',  title: '已完成订单',   value: 106, unit: '单', change: '完成率 68%', link: '/order?status=8010' },
      ],
      charts: [
        { key: 'orderTrend', title: '订单趋势', type: 'line', data: { xAxis: ['5/12','5/13','5/14','5/15','5/16','5/17','5/18'], series: [
          { name: '新建订单', data: [12,15,18,14,20,16,22] },
          { name: '完成订单', data: [8,10,12,11,15,13,18] },
          { name: '驳回订单', data: [1,2,1,0,2,1,1] },
        ]}},
        { key: 'phaseDistribution', title: '订单阶段分布', type: 'pie', data: { items: [
          { name: '待审核', value: 8 }, { name: '设计中', value: 15 },
          { name: '生产中', value: 12 }, { name: '质检中', value: 8 },
          { name: '待出库', value: 7 }, { name: '已完成', value: 106 },
        ]}},
      ],
      todos: [
        { id: 1, title: '待审核修改申请', count: 3, urgent: true },
        { id: 2, title: '被驳回需重新提交', count: 2 },
      ],
    }),

    designer: () => ({
      cards: [
        { key: 'totalWorkOrders',    title: '我的工单总数', value: 89, unit: '单', change: '+6.2%', trend: 'up', link: '/design' },
        { key: 'pendingStartOrders', title: '待开始工单',   value: 5,  unit: '单', link: '/design?status=2010' },
        { key: 'inDesignOrders',     title: '设计中工单',   value: 12, unit: '单', change: '平均用时 18.5h', link: '/design?status=2020' },
        { key: 'pendingReviewOrders',title: '待审核工单',   value: 8,  unit: '单', link: '/design?status=2040' },
        { key: 'completedOrders',    title: '已完成工单',   value: 64, unit: '单', change: '通过率 92%', trend: 'up', link: '/design?status=8010' },
      ],
      charts: [
        { key: 'workOrderTrend', title: '工单完成趋势', type: 'line', data: { xAxis: ['5/12','5/13','5/14','5/15','5/16','5/17','5/18'], series: [
          { name: '新接工单', data: [8,10,12,9,14,11,15] },
          { name: '完成工单', data: [6,8,10,8,11,9,12] },
          { name: '驳回工单', data: [1,0,1,1,1,0,1] },
        ]}},
        { key: 'statusDistribution', title: '工单状态分布', type: 'pie', data: { items: [
          { name: '待开始', value: 5 }, { name: '设计中', value: 12 },
          { name: '待审核', value: 8 }, { name: '已完成', value: 64 },
        ]}},
      ],
      todos: [
        { id: 1, title: '加急工单待处理', count: 3, urgent: true },
        { id: 2, title: '待开始工单', count: 5 },
      ],
    }),

    production: () => ({
      cards: [
        { key: 'totalTasks',        title: '我的任务总数', value: 78, unit: '单', change: '+5.4%', trend: 'up', link: '/manufacture' },
        { key: 'pendingStartTasks', title: '待开始任务',   value: 6,  unit: '单', link: '/manufacture?status=3010' },
        { key: 'inProductionTasks', title: '生产中任务',   value: 14, unit: '单', change: '平均用时 32.5h', link: '/manufacture?status=3020' },
        { key: 'pendingQcTasks',    title: '待质检任务',   value: 9,  unit: '单', link: '/manufacture?status=3030' },
        { key: 'completedTasks',    title: '已完成任务',   value: 49, unit: '单', change: '返工率 4.2%', trend: 'up', link: '/manufacture?status=8010' },
      ],
      charts: [
        { key: 'taskTrend', title: '任务完成趋势', type: 'line', data: { xAxis: ['5/12','5/13','5/14','5/15','5/16','5/17','5/18'], series: [
          { name: '新接任务', data: [9,11,10,12,13,11,14] },
          { name: '完成任务', data: [7,9,8,10,11,9,12] },
          { name: '返工任务', data: [0,1,0,1,0,0,1] },
        ]}},
        { key: 'taskStatusDistribution', title: '任务状态分布', type: 'pie', data: { items: [
          { name: '待开始', value: 6 }, { name: '生产中', value: 14 },
          { name: '待质检', value: 9 }, { name: '已完成', value: 49 },
        ]}},
      ],
      todos: [
        { id: 1, title: '加急任务待处理', count: 3, urgent: true },
        { id: 2, title: '待开始任务', count: 6 },
      ],
    }),

    quality: () => ({
      cards: [
        { key: 'productCount',   title: '产品数量',     value: 385,   unit: '单', link: '/quality' },
        { key: 'pendingQcCount', title: '待检数量',     value: 45,    unit: '单', change: '-3.2%', trend: 'down', link: '/quality?status=5010' },
        { key: 'reworkCount',    title: '返工数量',     value: 8,     unit: '单', link: '/quality?status=5010' },
        { key: 'qcPassRate',     title: '质检通过率',   value: '94%', change: '+1.5%', trend: 'up', link: '/quality' },
        { key: 'avgQcDuration',  title: '平均质检时长', value: 35,    unit: '分钟', change: '-2 分钟环比', trend: 'down', link: '/quality' },
      ],
      charts: [
        { key: 'qcResultTrend', title: '质检结果趋势', type: 'line', data: { xAxis: ['5/12','5/13','5/14','5/15','5/16','5/17','5/18'], series: [
          { name: '质检通过', data: [24,26,25,28,27,29,26] },
          { name: '质检不通过', data: [2,1,2,1,2,1,2] },
        ]}},
        { key: 'productTypeDistribution', title: '产品类型分布', type: 'pie', data: { items: [
          { name: '膝关节假体', value: 45 }, { name: '髋关节假体', value: 38 },
          { name: '脊柱植入物', value: 32 }, { name: '其他产品', value: 27 },
        ]}},
        { key: 'qcIssueTypes', title: '质量问题分类统计', type: 'bar', data: {
          xAxis: ['尺寸偏差','表面瑕疵','材料问题','其他'],
          series: [{ name: '问题数', data: [8,5,3,2] }],
        }},
      ],
      todos: [
        { id: 1, title: '待质检任务', count: 45, urgent: true },
        { id: 2, title: '返工任务跟进', count: 8 },
      ],
    }),

    finance: () => ({
      cards: [
        { key: 'totalOrderAmount',    title: '订单总金额',   value: '¥ 2,800,000', change: '+8%', trend: 'up', link: '/order' },
        { key: 'paidAmount',          title: '已收款金额',   value: '¥ 2,156,000', change: '收款率 77%', trend: 'up', link: '/order?paymentStatus=paid' },
        { key: 'unpaidAmount',        title: '待收款金额',   value: '¥ 644,000', link: '/order?paymentStatus=unpaid' },
        { key: 'overdueAmount',       title: '逾期未收款',   value: '¥ 84,000', trend: 'down', link: '/order?paymentStatus=overdue' },
        { key: 'monthNewOrderAmount', title: '新增订单额',   value: '¥ 700,000', change: '+6%', trend: 'up', link: '/order?timeRange=month' },
        { key: 'avgOrderAmount',      title: '平均订单金额', value: '¥ 233,333', link: '/order' },
      ],
      charts: [
        { key: 'amountTrend', title: '订单金额趋势（万元）', type: 'line', data: { xAxis: ['5/12','5/13','5/14','5/15','5/16','5/17','5/18'], series: [
          { name: '订单总额', data: [12,15,10,18,14,20,16] },
          { name: '已收款',   data: [10,12,8,15,12,18,14] },
          { name: '待收款',   data: [2,3,2,4,3,5,4] },
        ]}},
        { key: 'paymentStatusDistribution', title: '收款状态分布', type: 'pie', data: { items: [
          { name: '已收款', value: 14 }, { name: '部分收款', value: 6 }, { name: '未收款', value: 5 },
        ]}},
        { key: 'deptPerformance', title: '部门业绩对比（万元）', type: 'bar', data: {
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
        { key: 'deptTotalOrders',     title: '部门订单总数', value: 428, unit: '单', change: '+8.3%', trend: 'up' as const, link: '/order' },
        { key: 'pendingReviewOrders', title: '待审核订单',   value: 15,  unit: '单', link: '/order?status=1020' },
        { key: 'inProgressOrders',    title: '进行中订单',   value: 126, unit: '单', link: '/order?status=2010,2020,2040,3010,3020,4010,5010,5050,6010' },
        { key: 'completedOrders',     title: '已完成订单',   value: 287, unit: '单', change: '完成率 67%', link: '/order?status=8010' },
        { key: 'rejectedOrders',      title: '驳回订单数',   value: 12,  unit: '单', change: '驳回率 2.8%', trend: 'down' as const, link: '/order?status=1040' },
        { key: 'avgOrdersPerPerson',  title: '人均订单量',   value: 71,  unit: '单/人', change: '6 名业务员', link: '/order' },
      ],
      charts: [
        { key: 'deptOrderTrend', title: '部门订单趋势', type: 'line' as const, data: { xAxis: ['5/12','5/13','5/14','5/15','5/16','5/17','5/18'], series: [
          { name: '新建', data: [45,52,48,55,62,58,68] },
          { name: '完成', data: [38,42,40,45,50,48,55] },
          { name: '驳回', data: [2,3,1,2,4,2,3] },
        ]}},
        { key: 'salesmanPerformance', title: '业务员业绩对比', type: 'bar' as const, data: {
          xAxis: ['张三','李四','王五','赵六','钱七','孙八'],
          series: [
            { name: '完成订单', data: [52,48,45,42,38,35] },
            { name: '进行中',   data: [18,22,20,25,28,24] },
            { name: '驳回',     data: [2,1,3,2,4,3] },
          ],
        }},
        { key: 'phaseDistribution', title: '订单阶段分布', type: 'ring' as const, data: { items: [
          { name: '待审核', value: 15 }, { name: '设计中', value: 42 },
          { name: '生产中', value: 38 }, { name: '质检中', value: 28 },
          { name: '待出库', value: 18 }, { name: '已完成', value: 287 },
        ]}},
      ],
      todos: [
        { id: 1, title: '待审核订单', count: 15 },
        { id: 2, title: '超时未处理订单', count: 4, urgent: true },
      ],
    }),

    design_manager: () => ({
      cards: [
        { key: 'teamTotalOrders',     title: '团队工单总数', value: 342,    unit: '单', change: '+7.8%', trend: 'up' as const, link: '/design' },
        { key: 'unassignedOrders',    title: '待分配工单',   value: 18,     unit: '单', link: '/design?status=2010' },
        { key: 'inDesignOrders',      title: '设计中工单',   value: 95,     unit: '单', change: '8 名设计师', link: '/design?status=2020' },
        { key: 'pendingReviewOrders', title: '待审核工单',   value: 32,     unit: '单', change: '平均等待 4.2h', link: '/design?status=2040' },
        { key: 'reviewPassRate',      title: '审核通过率',   value: '91%',  change: '+2.5%', trend: 'up' as const, link: '/design' },
        { key: 'avgCompleteDuration', title: '平均完成时长', value: 22.5,   unit: '小时', change: '-1.8h 环比', trend: 'down' as const, link: '/design' },
      ],
      charts: [
        { key: 'designerWorkload', title: '设计师工作负载对比', type: 'bar' as const, data: {
          xAxis: ['张三','李四','王五','赵六','钱七','孙八','周九','吴十'],
          series: [
            { name: '待开始', data: [3,2,4,2,3,2,1,1] },
            { name: '设计中', data: [8,10,12,14,11,13,15,12] },
            { name: '已完成', data: [42,38,45,40,43,41,39,44] },
          ],
        }},
        { key: 'reviewPassRateTrend', title: '审核通过率趋势', type: 'line' as const, data: { xAxis: ['第1周','第2周','第3周','第4周'], series: [
          { name: '通过率', data: [88,90,89,91] },
        ]}},
        { key: 'orderFlowFunnel', title: '工单流转漏斗', type: 'funnel' as const, data: { items: [
          { name: '待分配', value: 18 }, { name: '设计中', value: 95 },
          { name: '待审核', value: 32 }, { name: '已完成', value: 197 },
        ]}},
      ],
      todos: [
        { id: 1, title: '待分配工单', count: 18 },
        { id: 2, title: '超时未完成工单', count: 5, urgent: true },
      ],
    }),

    production_manager: () => ({
      cards: [
        { key: 'teamTotalTasks',        title: '团队任务总数', value: 385,   unit: '单', change: '+8.5%', trend: 'up' as const, link: '/manufacture' },
        { key: 'unassignedTasks',       title: '待分配任务',   value: 12,    unit: '单', link: '/manufacture?status=3010' },
        { key: 'inProductionTasks',     title: '生产中任务',   value: 118,   unit: '单', change: '12 名生产员', link: '/manufacture?status=3020' },
        { key: 'pendingQcTasks',        title: '待质检任务',   value: 45,    unit: '单', change: '平均等待 3.8h', link: '/manufacture?status=3030' },
        { key: 'qcPassRate',            title: '质检通过率',   value: '94%', change: '+1.8%', trend: 'up' as const, link: '/manufacture' },
        { key: 'avgProductionDuration', title: '平均生产时长', value: 28.5,  unit: '小时', change: '-2.3h 环比', trend: 'down' as const, link: '/manufacture' },
      ],
      charts: [
        { key: 'workerWorkload', title: '生产员工作负载对比', type: 'bar' as const, data: {
          xAxis: ['张三','李四','王五','赵六','钱七','孙八','周九','吴十','郑十一','王十二'],
          series: [
            { name: '生产中', data: [10,12,11,13,9,11,12,10,14,11] },
            { name: '已完成', data: [32,28,35,30,33,31,29,34,27,36] },
          ],
        }},
        { key: 'qcPassRateTrend', title: '质检通过率趋势', type: 'line' as const, data: { xAxis: ['第1周','第2周','第3周','第4周'], series: [
          { name: '通过率', data: [92,93,93,94] },
        ]}},
        { key: 'productionFlowFunnel', title: '生产流转漏斗', type: 'funnel' as const, data: { items: [
          { name: '生产中', value: 118 }, { name: '待质检', value: 45 }, { name: '已完成', value: 200 },
        ]}},
      ],
      todos: [
        { id: 1, title: '待质检任务', count: 45 },
        { id: 2, title: '超时未完成任务', count: 4, urgent: true },
      ],
    }),

    warehouse: () => ({
      cards: [
        { key: 'pendingInboundTasks', title: '待入库任务',   value: 38,  unit: '单', link: '/storage?status=6010' },
        { key: 'todayInbound',        title: '今日入库数',   value: 26,  unit: '单', change: '+4.2%', trend: 'up' as const, link: '/storage' },
        { key: 'currentStock',        title: '当前库存总量', value: 142, unit: '单', link: '/storage' },
        { key: 'todayOutbound',       title: '今日出库数',   value: 31,  unit: '单', change: '+6.8%', trend: 'up' as const, link: '/storage' },
      ],
      charts: [
        { key: 'inOutboundTrend', title: '出入库趋势', type: 'line' as const, data: { xAxis: ['5/12','5/13','5/14','5/15','5/16','5/17','5/18'], series: [
          { name: '入库数量', data: [22,25,24,28,26,29,26] },
          { name: '出库数量', data: [26,28,27,30,29,32,31] },
        ]}},
        { key: 'stockDistribution', title: '库存产品分布', type: 'pie' as const, data: { items: [
          { name: '膝关节假体', value: 45 }, { name: '髋关节假体', value: 38 },
          { name: '脊柱植入物', value: 32 }, { name: '其他产品',   value: 27 },
        ]}},
      ],
      todos: [
        { id: 1, title: '待入库任务', count: 38 },
        { id: 2, title: '待出库任务', count: 12 },
        { id: 3, title: '库存预警（超30天未出库）', count: 5, urgent: true },
      ],
    }),

    company_admin: () => ({
      cards: [
        { key: 'totalOrders',          title: '订单总量', value: 1285, unit: '单', change: '+9.2%', trend: 'up', link: '/order' },
        { key: 'canceledOrders',       title: '已取消',   value: 65,   unit: '单', link: '/order?status=9010' },
        { key: 'printingOrders',       title: '打印中',   value: 118,  unit: '单', link: '/manufacture?status=3020' },
        { key: 'designCompletedOrders',title: '设计完成', value: 197,  unit: '单', link: '/design?status=2050' },
        { key: 'printCompletedOrders', title: '打印完成', value: 200,  unit: '单', link: '/manufacture?status=3030' },
        { key: 'designingOrders',      title: '设计中',   value: 95,   unit: '单', link: '/design?status=2020' },
      ],
      charts: [
        { key: 'yoyComparison', title: '同比分析', type: 'bar', data: {
          xAxis: ['1月','2月','3月','4月','5月','6月'],
          series: [
            { name: '今年', data: [285,310,325,365,380,420] },
            { name: '去年', data: [245,268,290,315,330,358] },
          ],
        }},
        { key: 'momComparison', title: '环比分析', type: 'line', data: { xAxis: ['1月','2月','3月','4月','5月','6月'], series: [
          { name: '环比增长率', data: [8.5,8.8,4.8,12.3,4.1,10.5] },
        ]}},
        { key: 'orderTrend', title: '订单趋势', type: 'line', data: { xAxis: ['第1周','第2周','第3周','第4周'], series: [
          { name: '新建订单', data: [285,310,325,365] },
          { name: '完成订单', data: [195,210,225,243] },
        ]}},
        { key: 'deptPerformance', title: '各部门业绩对比', type: 'bar', data: {
          xAxis: ['华南区','华东区','华北区','西南区','华中区'],
          series: [{ name: '订单数', data: [428,385,342,298,256] }],
        }},
      ],
      todos: [
        { id: 1, title: '当前异常订单', count: 5, urgent: true },
        { id: 2, title: '今日新增订单', count: 12 },
        { id: 3, title: '各阶段待处理任务', count: 38 },
      ],
    }),

    super_admin: () => ({
      cards: [
        { key: 'totalOrders',          title: '订单总量', value: 1285, unit: '单', change: '+9.2%', trend: 'up' as const, link: '/order' },
        { key: 'canceledOrders',       title: '已取消',   value: 65,   unit: '单', link: '/order?status=9010' },
        { key: 'printingOrders',       title: '打印中',   value: 118,  unit: '单', link: '/manufacture?status=3020' },
        { key: 'designCompletedOrders',title: '设计完成', value: 197,  unit: '单', link: '/design?status=2050' },
        { key: 'printCompletedOrders', title: '打印完成', value: 200,  unit: '单', link: '/manufacture?status=3030' },
        { key: 'designingOrders',      title: '设计中',   value: 95,   unit: '单', link: '/design?status=2020' },
        { key: 'activeUsers',          title: '系统活跃用户', value: 156, unit: '人', change: '+5.8%', trend: 'up' as const },
        { key: 'dataGrowth',           title: '数据增长', value: '12.5%', change: '本月新增数据', trend: 'up' as const },
      ],
      charts: [
        { key: 'yoyComparison', title: '同比分析', type: 'bar' as const, data: {
          xAxis: ['1月','2月','3月','4月','5月','6月'],
          series: [
            { name: '今年', data: [285,310,325,365,380,420] },
            { name: '去年', data: [245,268,290,315,330,358] },
          ],
        }},
        { key: 'momComparison', title: '环比分析', type: 'line' as const, data: { xAxis: ['1月','2月','3月','4月','5月','6月'], series: [
          { name: '环比增长率', data: [8.5,8.8,4.8,12.3,4.1,10.5] },
        ]}},
        { key: 'orderTrend', title: '订单趋势分析', type: 'line' as const, data: { xAxis: ['第1周','第2周','第3周','第4周'], series: [
          { name: '新建订单', data: [285,310,325,365] },
          { name: '完成订单', data: [195,210,225,243] },
          { name: '取消订单', data: [8,10,9,11] },
        ]}},
        { key: 'deptPerformance', title: '部门业绩对比', type: 'bar' as const, data: {
          xAxis: ['华南区','华东区','华北区','西南区','华中区'],
          series: [{ name: '订单数', data: [428,385,342,298,256] }],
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
        onlineUsers: 156,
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
      { key: 'trend', title: '订单趋势', type: 'line', data: { xAxis: ['5/12','5/13','5/14','5/15','5/16','5/17','5/18'], series: [
        { name: '新增订单', data: [12,15,10,18,14,20,16] },
      ]}},
      { key: 'phase', title: '订单阶段分布', type: 'pie', data: { items: [
        { name: '进行中', value: 8 }, { name: '已完成', value: 10 },
      ]}},
    ],
    todos: [{ id: 1, title: '待处理订单', count: 5 }],
  }
}
