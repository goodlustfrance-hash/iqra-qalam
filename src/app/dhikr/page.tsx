{(item.when || item.why) && (
  <div className="mb-3 space-y-2 rounded-lg border border-primary-200 bg-primary-50/40 p-3 text-xs dark:border-primary-700 dark:bg-primary-900/40">
    {item.when && (
      <p className="text-primary-700 dark:text-parchment-200">
        <strong className="text-primary-900 dark:text-parchment-50">⏰ {t('dhikr.whenLabel')} :</strong> {item.when}
      </p>
    )}
    {item.why && (
      <p className="text-primary-700 dark:text-parchment-200">
        <strong className="text-primary-900 dark:text-parchment-50">💡 {t('dhikr.whyLabel')} :</strong> {item.why}
      </p>
    )}
  </div>
)}